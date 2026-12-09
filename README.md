# Sảnh Ô tô

Website tiếng Việt để khám phá và so sánh các mẫu ô tô tại Việt Nam. Bốn màn hình đọc hồ sơ qua Next.js → API .NET → PostgreSQL. Bộ JSON chuẩn có 30 cấu hình. [Danh sách phiên bản, nguồn và ảnh](docs/CATALOG_30.md).

## Chạy trên Windows

1. Clone nhánh `main` hoặc mở bản clone hiện có. Mở Docker Desktop ở chế độ Linux containers. Trong PowerShell tại thư mục gốc, làm lần lượt các bước [thiết lập PostgreSQL và API](#thiết-lập-postgresql-và-api-trên-windows), từ kiểm tra dữ liệu đến chạy API.
2. Từ thư mục gốc trong cửa sổ PowerShell thứ hai, kiểm tra kết nối và khởi động frontend production. Nếu chạy song song, dùng đúng cổng API đã chọn và chọn cổng web còn trống.

   ```powershell
   $apiPort = 5160
   $webPort = 3000
   curl.exe --fail "http://127.0.0.1:${apiPort}/health"
   curl.exe --fail "http://127.0.0.1:${apiPort}/health/db"
   $env:SANHOTO_API_URL = "http://127.0.0.1:${apiPort}"
   npm.cmd --prefix web ci
   npm.cmd --prefix web run build
   npm.cmd --prefix web run start -- --hostname 127.0.0.1 --port $webPort
   ```

`SANHOTO_API_URL` là địa chỉ gốc của API mà tiến trình Next.js sử dụng ở runtime. Mặc định là `http://127.0.0.1:5160`. Có thể đặt `SANHOTO_API_URL=http://127.0.0.1:5160` trong `web/.env.local` rồi khởi động lại Next.js. Chuỗi kết nối PostgreSQL chỉ đặt cho backend.

Mở [trang chủ](http://127.0.0.1:3000/), [danh mục](http://127.0.0.1:3000/danh-muc), [chi tiết Xpander](http://127.0.0.1:3000/xe/mitsubishi-new-xpander-at-premium-my27-vn) và [bảng Xpander và VF 8](http://127.0.0.1:3000/so-sanh?a=mitsubishi-new-xpander-at-premium-my27-vn&b=vinfast-vf8-the-he-moi-comfort-vn-01). Danh mục có 30 hồ sơ sau khi nhập bộ JSON chuẩn. Các URL trên dùng cổng mặc định. Nếu giao diện báo lỗi tải, kiểm tra tiến trình API và `/health/db`, sau đó chọn **Thử lại** trên trang đang mở.

## Công cụ

- Git, Node.js **24 LTS** và npm **11**. Phiên bản dùng trong mốc là Node.js **24.19.0** và npm **11.17.0**.
- .NET SDK **10.0.401**, được khóa trong `global.json`.
- Docker Desktop và Docker Compose để chạy PostgreSQL **18.x**. Node.js và .NET chạy trực tiếp trên Windows.

Các lệnh sau dùng PowerShell từ thư mục gốc, trừ khi có chỉ dẫn khác.

## Thiết lập PostgreSQL và API trên Windows

Từ thư mục gốc, kiểm tra bộ dữ liệu và build API bằng các phiên bản đã khóa.

```powershell
node data/validate-vehicles.mjs
dotnet tool restore
dotnet tool run dotnet-ef --version
dotnet build SanhOto.slnx -c Release
```

Tạo `.env` tại thư mục gốc nếu chưa có. [`.env.example`](.env.example) liệt kê các biến cần dùng. Git bỏ qua `.env`. Dùng lại mật khẩu đã tạo cho volume hiện có vì PostgreSQL chỉ đọc mật khẩu khởi tạo khi volume còn trống.

Mỗi phiên chạy song song dùng một checkout, tên Compose project và cổng host riêng. Ví dụ đổi `$composeProject` thành `sanh-o-to-kiem-tra`, `$postgresPort` thành một cổng trống như `55438`, rồi chọn cổng API và web riêng. Nếu checkout đó đã có `.env`, sửa dòng `SANHOTO_POSTGRES_PORT` trong tệp trước khi chạy Compose.

```powershell
$composeProject = 'sanh-o-to'
$postgresPort = 55436
if (-not (Test-Path .env)) {
    $randomBytes = New-Object byte[] 32
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($randomBytes) } finally { $rng.Dispose() }
    $dbPassword = [BitConverter]::ToString($randomBytes).Replace('-', '')
    Set-Content -LiteralPath .env -Encoding ascii -Value @(
        "SANHOTO_POSTGRES_PASSWORD=$dbPassword"
        "SANHOTO_POSTGRES_PORT=$postgresPort"
    )
}
docker compose -p $composeProject up -d --wait
docker compose -p $composeProject ps
```

Compose tạo database `sanh_o_to` trong volume `<tên-project>_postgres-data`. Cổng mặc định là `127.0.0.1:55436`, bao gồm trường hợp `.env` cũ chưa đặt cổng. Dùng `docker compose -p $composeProject stop` để dừng đúng phiên PostgreSQL và giữ dữ liệu.

Tiếp tục trong cửa sổ PowerShell đã chạy Compose. Đọc mật khẩu từ `.env` vào biến môi trường kết nối dùng cho migration, nhập dữ liệu và API.

```powershell
$dbPasswordLine = Get-Content .env | Where-Object { $_ -like 'SANHOTO_POSTGRES_PASSWORD=*' } | Select-Object -First 1
if (-not $dbPasswordLine) { throw 'Thiếu SANHOTO_POSTGRES_PASSWORD trong .env' }
$dbPassword = $dbPasswordLine.Split('=', 2)[1]
$postgresBinding = docker compose -p $composeProject port postgres 5432
if ($LASTEXITCODE -ne 0 -or -not ($postgresBinding -match '^127\.0\.0\.1:(\d+)$')) {
    throw 'Không tìm thấy cổng PostgreSQL của Compose project'
}
$env:ConnectionStrings__Postgres = "Host=127.0.0.1;Port=$($Matches[1]);Database=sanh_o_to;Username=sanh_local;Password=$dbPassword;Timeout=5"
```

Có thể dùng `dotnet user-secrets set 'ConnectionStrings:Postgres' 'CHUOI_KET_NOI_LOCAL' --project api/SanhOto.Api` khi phát triển. Chọn môi trường `Development` để ASP.NET Core và EF Core nạp user secrets. Quy trình Release bên dưới dùng biến môi trường kết nối.

### Migrate và nhập dữ liệu

```powershell
$env:ASPNETCORE_ENVIRONMENT = 'Production'
dotnet tool run dotnet-ef database update --project api/SanhOto.Api --configuration Release --no-build
dotnet run --project api/SanhOto.Api -c Release --no-build --no-launch-profile -- import-vehicles
```

Lệnh nhập mặc định dùng `data/vehicles`. Có thể truyền thư mục khác ngay sau `import-vehicles`. Lô được kiểm tra đầy đủ trước khi ghi trong một giao dịch. Database rỗng nhận `{"created":30,"updated":0,"unchanged":0}`. Chạy lại cùng bộ nhận `{"created":0,"updated":0,"unchanged":30}`. Khi có lỗi, lệnh trả mã thoát khác 0. Khi cập nhật từ bộ tám hồ sơ trước, áp dụng migration rồi nhập lại để thêm 22 hồ sơ và cập nhật tám ID đã có. Các hồ sơ vắng trong lô được giữ lại.

### Chạy và gọi API

```powershell
$apiPort = 5160
dotnet run --project api/SanhOto.Api -c Release --no-build --no-launch-profile -- --urls "http://127.0.0.1:${apiPort}"
```

Từ cửa sổ PowerShell chạy web, có thể gọi các tuyến sau để xem mã HTTP và JSON. Dùng `$apiPort` đã chọn cho phiên này.

```powershell
$apiUrl = "http://127.0.0.1:${apiPort}"
curl.exe -i "$apiUrl/health"
curl.exe -i "$apiUrl/health/db"
curl.exe -i "$apiUrl/api/vehicles"
curl.exe -i "$apiUrl/api/vehicles?q=mazda&nhom=suv"
curl.exe -i "$apiUrl/api/vehicles/ford-ranger-vn-01"
curl.exe -i "$apiUrl/api/vehicles/mazda-3-premium-2025"
curl.exe -i "$apiUrl/api/vehicles/mitsubishi-new-xpander-at-premium-my27-vn"
curl.exe -i "$apiUrl/api/vehicle-comparisons?a=mitsubishi-new-xpander-at-premium-my27-vn&b=vinfast-vf8-the-he-moi-comfort-vn-01"
```

`/health` trả HTTP 200 và `{"status":"ok"}`. `/health/db` trả HTTP 200 và `ok` khi kết nối được. HTTP 503 với `not_configured` cho biết thiếu cấu hình, còn `unavailable` cho biết cấu hình hiện tại chưa kết nối được. Ví dụ `ford-ranger-vn-01` kiểm tra phản hồi 404 cho ID vắng trong bộ dữ liệu. Ví dụ `mazda-3-premium-2025` kiểm tra phản hồi `legacy` cho ID prototype. [Hợp đồng API](docs/DATA_CONTRACT.md)

Xem [trạng thái và kết quả kiểm tra thực tế](docs/PROJECT_STATUS.md).
