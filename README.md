# Sảnh Ô tô

Website tiếng Việt để khám phá các mẫu ô tô phổ biến tại Việt Nam. Prototype Mốc 1 gồm trang chủ, danh mục, hồ sơ xe và bảng so sánh hai xe. Cả bốn màn hình chạy bằng dữ liệu mẫu trong frontend.

## Chạy prototype Mốc 1 trên Windows

Từ thư mục gốc, chạy ba lệnh sau rồi mở [Sảnh Ô tô](http://127.0.0.1:3000/). Frontend tự phục vụ dữ liệu mẫu, ảnh và phông chữ.

```powershell
npm.cmd --prefix web ci
npm.cmd --prefix web run build
npm.cmd --prefix web run start -- --hostname 127.0.0.1
```

## Công cụ

- Git, Node.js **24 LTS** và npm **11**. Phiên bản dùng trong mốc là Node.js **24.19.0** và npm **11.17.0**.
- .NET SDK **10.0.401**, được khóa trong `global.json`.
- PostgreSQL **18.x** cho API hồ sơ xe và tác vụ nhập. Prototype và endpoint `/health` có thể chạy trước khi cài PostgreSQL. [Bộ cài PostgreSQL cho Windows](https://www.postgresql.org/download/windows/).

Các lệnh sau dùng PowerShell từ thư mục gốc, trừ khi có chỉ dẫn khác.

## Thiết lập backend Mốc 4 trên Windows

Từ thư mục gốc, kiểm tra bộ dữ liệu và build API bằng các phiên bản đã khóa.

```powershell
node data/validate-vehicles.mjs
dotnet tool restore
dotnet tool run dotnet-ef --version
dotnet build SanhOto.slnx -c Release
```

Tạo database rỗng `sanh_o_to` trong pgAdmin hoặc bằng PowerShell. Ví dụ sau dùng đường dẫn cài đặt mặc định và tài khoản local `postgres`.

```powershell
& 'C:/Program Files/PostgreSQL/18/bin/psql.exe' -h localhost -U postgres -d postgres -c 'CREATE DATABASE sanh_o_to;'
```

Đặt biến môi trường trong cửa sổ PowerShell dùng để migrate, nhập và chạy API. Thay tên tài khoản và mật khẩu mẫu bằng thông tin local. Giữ chuỗi kết nối thật ngoài Git.

```powershell
$env:ConnectionStrings__Postgres = 'Host=localhost;Port=5432;Database=sanh_o_to;Username=YOUR_USER;Password=YOUR_PASSWORD;Timeout=5'
```

Có thể dùng `dotnet user-secrets set 'ConnectionStrings:Postgres' 'CHUOI_KET_NOI_LOCAL' --project api/SanhOto.Api` thay cho biến môi trường. Đặt `ASPNETCORE_ENVIRONMENT` như bên dưới để EF Core nạp user secrets. Profile `http` cũng dùng `Development` khi nhập và chạy API.

### Migrate và nhập dữ liệu

```powershell
$env:ASPNETCORE_ENVIRONMENT = 'Development'
dotnet tool run dotnet-ef database update --project api/SanhOto.Api --configuration Release --no-build
dotnet run --project api/SanhOto.Api -c Release --no-build --launch-profile http -- import-vehicles
```

Lệnh nhập mặc định dùng `data/vehicles`. Có thể truyền thư mục khác ngay sau `import-vehicles`. Lô được kiểm tra đầy đủ trước khi ghi trong một giao dịch. Database rỗng nhận `{"created":8,"updated":0,"unchanged":0}`. Chạy lại cùng bộ nhận `{"created":0,"updated":0,"unchanged":8}`. Khi có lỗi, lệnh trả mã thoát khác 0. Các hồ sơ vắng trong lô được giữ lại.

### Chạy và gọi API

```powershell
dotnet run --project api/SanhOto.Api -c Release --no-build --launch-profile http
```

Từ một cửa sổ PowerShell khác, gọi các tuyến sau. `curl.exe -i` hiển thị cả mã HTTP và JSON.

```powershell
curl.exe -i http://localhost:5160/health
curl.exe -i http://localhost:5160/health/db
curl.exe -i http://localhost:5160/api/vehicles
curl.exe -i 'http://localhost:5160/api/vehicles?q=mazda&nhom=suv'
curl.exe -i http://localhost:5160/api/vehicles/ford-ranger-vn-01
curl.exe -i http://localhost:5160/api/vehicles/mazda-3-premium-2025
curl.exe -i http://localhost:5160/api/vehicles/mitsubishi-new-xpander-at-premium-my27-vn
curl.exe -i 'http://localhost:5160/api/vehicle-comparisons?a=mitsubishi-new-xpander-at-premium-my27-vn&b=vinfast-vf8-the-he-moi-comfort-vn-01'
```

`/health` trả HTTP 200 và `{"status":"ok"}`. `/health/db` trả HTTP 200 và `ok` khi kết nối được. HTTP 503 với `not_configured` cho biết thiếu cấu hình, còn `unavailable` cho biết cấu hình hiện tại chưa kết nối được. Xem [hợp đồng API](docs/DATA_CONTRACT.md) để biết cấu trúc phản hồi và cách xử lý ID prototype.

Xem [trạng thái và kết quả kiểm tra thực tế](docs/PROJECT_STATUS.md).
