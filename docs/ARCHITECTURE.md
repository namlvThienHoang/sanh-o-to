# Kiến trúc Sảnh Ô tô

## Đã chốt

Một repo `sanh-o-to` dành cho website công khai. Mốc 0 chạy trên Windows local với chi phí dịch vụ 0 đồng. Vercel và Render thuộc giai đoạn sau.

| Vị trí | Vai trò |
| --- | --- |
| `web/` | Package `sanh-o-to` dùng Next.js 16 App Router, TypeScript, Tailwind CSS 4, React, Node.js 24 LTS và npm. |
| `api/SanhOto.Api/` | ASP.NET Core Web API, target `net10.0`, EF Core 10 và provider Npgsql cho PostgreSQL. |
| `SanhOto.slnx` | Solution `SanhOto`. |
| `data/vehicles/` | Vị trí dành cho JSON hồ sơ nguồn ở mốc dữ liệu. |
| `docs/` | Quyết định sản phẩm, giao diện, dữ liệu, kiến trúc và trạng thái. |

Phiên bản SDK nằm trong `global.json`. Phiên bản package .NET nằm trong project API, phiên bản dotnet-ef trong `dotnet-tools.json`, và cây phụ thuộc frontend trong `web/package-lock.json`. PostgreSQL 18.x là cơ sở dữ liệu local mục tiêu.

Luồng dữ liệu khi triển khai MVP là JSON nguồn → tác vụ nhập theo định danh → PostgreSQL → ASP.NET Core API → Next.js. Mốc 0 có trang frontend tĩnh và hai endpoint kiểm tra. `/health` kiểm tra tiến trình API. `/health/db` kiểm tra kết nối PostgreSQL qua EF Core khi có cấu hình. Dùng biến môi trường `ConnectionStrings__Postgres` hoặc .NET user secrets trong Development.

Đo thời gian API riêng với thời gian giao diện hiển thị kết quả. Báo cáo cấu hình máy, số lượng hồ sơ và số request đồng thời khi công bố số đo.

## Đề xuất

Với API nghiệp vụ, chạy bản Release, khởi động và làm nóng trước khi đo. Ghi endpoint, kịch bản truy vấn, cỡ mẫu, p50 và p95. Mục tiêu đề xuất là p95 ≤ 300 ms. Với giao diện, đo từ thao tác tìm hoặc lọc đến khi kết quả xuất hiện, đồng thời ghi trình duyệt và kích thước màn hình.

## Cần xác minh

Đo hiệu năng sau khi có API nghiệp vụ và tập dữ liệu đại diện. Kết quả HTTP của endpoint kiểm tra ở mốc 0 chỉ xác nhận nền tảng chạy local.
