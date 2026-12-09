# Trạng thái Sảnh Ô tô

Cập nhật ngày 09/12/2026.

## Mốc 0 · Đã làm

- Tạo tài liệu gốc về sản phẩm, UI/UX, dữ liệu, kiến trúc và cách chạy trên Windows.
- Tạo trang chủ tối thiểu bằng Next.js, dùng tiếng Việt và tên hiển thị Sảnh Ô tô. Tạo API với `/health` và `/health/db`.
- Cấu hình PostgreSQL qua biến môi trường hoặc .NET user secrets. Đưa chuỗi mẫu vào README.
- Khởi tạo Git local trên nhánh `main` và thêm `.gitignore`. Repo chưa có commit hoặc remote.

## Môi trường thực tế và phiên bản khóa

| Thành phần | Phiên bản |
| --- | --- |
| Máy chạy kiểm tra | Windows 10 Pro 10.0.19045 |
| Công cụ local | Git 2.54.0.windows.1, Node.js 24.19.0, npm 11.17.0 |
| SDK và runtime API | .NET SDK 10.0.401 khóa trong `global.json`, ASP.NET Core/.NET runtime 10.0.12 có sẵn |
| Frontend | Next.js 16.5.1, React và React DOM 19.3.1, Tailwind CSS và plugin PostCSS 4.3.5, PostCSS 8.5.34, TypeScript 5.9.3 |
| API | `net10.0`, EF Core và EF Core Design 10.0.16, Npgsql EF Core provider 10.0.4 |
| Công cụ EF local | dotnet-ef 10.0.16 trong manifest gốc |
| PostgreSQL | Dòng mục tiêu 18.x. Phiên bản máy chủ chưa xác minh. |

## Kiểm tra thực tế

| Lệnh hoặc thao tác đã chạy | Kết quả |
| --- | --- |
| `git init -b main`, `git status --short --branch`, `git remote -v`, `git check-ignore` | Nhánh `main` local, danh sách remote trống. Thư mục build và biến môi trường local được bỏ qua. |
| `npm.cmd install`, `npm.cmd ci`, `npm.cmd run build`, `npm.cmd ls --depth=0` trong `web/` | Tạo lockfile, cài lại từ lockfile và build thành công. Route `/` được tạo tĩnh. |
| Mở bản production trên `http://127.0.0.1:3000/` bằng Chrome headless 158.0.8127.108 | HTTP 200. Kiểm tra được `lang="vi"`, tiêu đề và H1 “Sảnh Ô tô”, cùng CSS do Tailwind tạo. |
| `dotnet tool restore`, `dotnet tool run dotnet-ef --version` | Khôi phục và chạy được dotnet-ef 10.0.16. |
| `dotnet restore SanhOto.slnx`, `dotnet build SanhOto.slnx -c Release --no-restore` | Build Release thành công, 0 cảnh báo và 0 lỗi. |
| Chạy DLL Release và kiểm tra qua HTTP | `GET /health` trả 200 và `{"status":"ok"}`. `GET /health/db` trả 503 và `{"status":"not_configured"}` khi thiếu cấu hình. |
| `dotnet run --project api/SanhOto.Api -c Release --no-build --launch-profile http` với cấu hình mẫu | `GET /health` trả 200. `GET /health/db` trả 503 và `{"status":"unavailable"}` khi chưa có máy chủ ở cổng 5432. |

## Chưa xác minh

- Kết nối thành công đến PostgreSQL 18.x. Máy kiểm tra chưa thấy dịch vụ PostgreSQL, lệnh `psql` trong PATH hay tiến trình lắng nghe cổng 5432. Docker CLI có sẵn, engine chưa chạy. Sau khi có PostgreSQL local, cấu hình và gọi lại `/health/db` theo [README](../README.md#kiểm-tra-postgresql-khi-đã-có-máy-chủ-18x).
- Đo hiệu năng API nghiệp vụ và nghiệm thu mobile chờ các mốc có màn hình, chức năng và dữ liệu tương ứng.

## Mốc kế tiếp

Dựng prototype desktop cho cả bốn màn hình bằng dữ liệu mẫu, ưu tiên trang chủ và bảng so sánh. Schema nghiệp vụ, dữ liệu xe thật và các luồng hoàn chỉnh thuộc các mốc sau.
