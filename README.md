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
- PostgreSQL **18.x** cho kiểm tra kết nối cơ sở dữ liệu. Trang chủ và endpoint `/health` có thể chạy trước khi cài PostgreSQL. [Bộ cài PostgreSQL cho Windows](https://www.postgresql.org/download/windows/).

Các lệnh sau dùng PowerShell từ thư mục gốc, trừ khi có chỉ dẫn khác.

## Cài phụ thuộc và build

```powershell
npm.cmd --prefix web ci
npm.cmd --prefix web run build
dotnet tool restore
dotnet tool run dotnet-ef --version
dotnet build SanhOto.slnx -c Release
```

## Chạy cả frontend và API kiểm tra của Mốc 0

Mở hai cửa sổ PowerShell tại thư mục gốc. Sau khi build, chạy frontend trong cửa sổ thứ nhất.

```powershell
npm.cmd --prefix web run start -- --hostname 127.0.0.1
```

Chạy API trong cửa sổ thứ hai.

```powershell
dotnet run --project api/SanhOto.Api -c Release --no-build --launch-profile http
```

Mở [trang chủ](http://127.0.0.1:3000) và gọi API từ một cửa sổ PowerShell khác.

```powershell
Invoke-RestMethod http://localhost:5160/health
```

API trả HTTP 200 và JSON `{"status":"ok"}`. Khi sửa frontend, có thể chạy `npm.cmd --prefix web run dev -- --hostname 127.0.0.1` thay cho lệnh `start`.

## Kiểm tra PostgreSQL khi đã có máy chủ 18.x

Tạo database rỗng `sanh_o_to` trong pgAdmin hoặc bằng PowerShell. Ví dụ sau dùng đường dẫn cài đặt mặc định và tài khoản quản trị local `postgres`.

```powershell
& 'C:/Program Files/PostgreSQL/18/bin/psql.exe' -h localhost -U postgres -d postgres -c 'CREATE DATABASE sanh_o_to;'
```

Trong cửa sổ chạy API, đặt biến môi trường bằng thông tin kết nối thực của máy. Chuỗi sau chỉ là mẫu.

```powershell
$env:ConnectionStrings__Postgres = 'Host=localhost;Port=5432;Database=sanh_o_to;Username=YOUR_USER;Password=YOUR_PASSWORD;Timeout=5'
dotnet run --project api/SanhOto.Api -c Release --no-build --launch-profile http
```

Có thể lưu khóa `ConnectionStrings:Postgres` bằng `dotnet user-secrets set` với `--project api/SanhOto.Api`. Profile `http` nạp user secrets nhờ môi trường `Development`. Giữ chuỗi kết nối thật ngoài repo.

```powershell
curl.exe -i http://localhost:5160/health/db
```

Endpoint trả HTTP 200 và trạng thái `ok` khi kết nối được. HTTP 503 với `not_configured` cho biết còn thiếu chuỗi kết nối, còn `unavailable` cho biết chưa kết nối được với cấu hình hiện tại.

Xem [trạng thái và kết quả kiểm tra thực tế](docs/PROJECT_STATUS.md).
