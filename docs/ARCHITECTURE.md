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

### Lưu trữ và API đọc Mốc 4

Migration EF Core tạo bảng `vehicles` với khóa chính `id` bất biến. Mỗi hàng lưu một hồ sơ nguồn đầy đủ trong `document` kiểu `jsonb`. Cách này giữ toàn bộ nguồn theo từng ID và thay thế nguyên hồ sơ khi nhập lại, phù hợp với truy vấn lấy một hoặc hai xe theo khóa chính. Hai đối tượng `modelYear` và `productionYear` nằm riêng. Giá, các quan sát trong `issues` và bằng chứng quyền ảnh giữ cấu trúc của tệp nguồn.

Cột `vehicle_group` lấy từ JSONB. Ba cột khóa tìm kiếm lưu hãng, mẫu và phiên bản đã chuẩn hóa. Danh mục lọc nhóm, tìm chuỗi con và sắp xếp theo ba khóa đó rồi theo ID bằng collation `C`. Phiên bản hiện tại có chỉ mục khóa chính. Cân nhắc chỉ mục phục vụ tìm chuỗi con và sắp xếp sau khi có tập dữ liệu đại diện và kế hoạch truy vấn đo được.

Lệnh `import-vehicles` dùng lại validator Node.js và nhận đúng lô đã kiểm tra từ tiến trình kiểm tra. Sau đó, tác vụ khóa ghi bảng trong giao dịch, đối chiếu các ID đã lưu và ghi các hồ sơ mới hoặc có thay đổi. API vẫn đọc được dữ liệu đã commit trong lúc nhập. Thứ tự khóa của đối tượng JSON và khoảng trắng của tệp không tạo cập nhật. Tác vụ giữ hồ sơ vắng khỏi lô. Git lưu lịch sử bộ JSON nguồn.

Tác vụ phát hiện các dấu hiệu tái sử dụng ID bằng hai đời xe hoặc hai loại động cơ đã xác minh, hoặc đổi tên hãng, mẫu hay phiên bản mà thiếu mô tả cấu hình khớp và URL căn cứ chung. Người biên tập đối chiếu thay đổi thế hệ và hệ dẫn động trong mô tả tự do khi cấp ID. Giá mới, năm sản xuất theo phạm vi mới và bằng chứng bổ sung cho trường chưa biết của cùng cấu hình cập nhật theo ID hiện có.

Ba tuyến đọc theo [hợp đồng Mốc 3](DATA_CONTRACT.md) là `/api/vehicles`, `/api/vehicles/{id}` và `/api/vehicle-comparisons`. API lấy bảng nguồn đầy đủ cho chi tiết, giữ đúng các nguồn được tham chiếu cho tóm tắt và ô so sánh. Ánh xạ bốn ID prototype thuộc API và gợi ý thay thế luôn nằm riêng trong đúng vị trí A/B. Việc chọn bản đại diện khi có nhiều đời thật của một mẫu sẽ được chốt theo luồng sản phẩm ở mốc tích hợp.

API và công cụ EF ghi log ra console trên Windows local. Cấu hình tắt Windows Event Log để thao tác migration chạy được với tài khoản thiếu quyền ghi vào nhật ký hệ thống.

Đo thời gian API riêng với thời gian giao diện hiển thị kết quả. Báo cáo cấu hình máy, số lượng hồ sơ và số request đồng thời khi công bố số đo.

### Tích hợp Next.js ở Mốc 5

Bốn route dựng HTML theo yêu cầu. Module server-only `web/lib/api.ts` đọc địa chỉ API từ `SANHOTO_API_URL`, lấy phản hồi mới với `cache: "no-store"` và giới hạn mỗi lần chờ ở 5 giây. Metadata và trang chi tiết dùng chung kết quả trong một request. Form tìm kiếm gửi GET, liên kết nhóm giữ từ khóa trong URL. Các trang dùng chung kiểu tóm tắt, thông số và hàm định dạng trong `web/lib/vehicles.ts`.

Thanh chọn lưu tối đa hai ID và nhãn trong sessionStorage. Định dạng Mốc 1 được đọc theo chính ID cũ. API quyết định gợi ý thay thế. Trang gợi ý giữ cặp đã lưu, còn trang so sánh đã tải thành công đồng bộ hai vị trí theo URL. [Số đo local với tám hồ sơ](PROJECT_STATUS.md#mốc-5--tích-hợp-và-nghiệm-thu-local).

## Bộ dữ liệu 30 hồ sơ

Migration mở rộng ràng buộc nhóm xe cho Hatchback và Bán tải. JSONB tiếp tục là nơi lưu thông số, bằng chứng từng trường và metadata ảnh. Các trường thông số bổ sung là tùy chọn để API tiếp tục đọc được hồ sơ đã nhập trước đây. Next.js phục vụ WebP local trong `web/public/images/vehicles/`. Trang danh mục dùng `srcset` và tải ảnh theo vùng nhìn thấy.

## Đề xuất

Với API nghiệp vụ, chạy bản Release, khởi động và làm nóng trước khi đo. Ghi endpoint, kịch bản truy vấn, cỡ mẫu, p50 và p95. Mục tiêu đề xuất là p95 ≤ 300 ms. Với giao diện, đo từ thao tác tìm hoặc lọc đến khi kết quả xuất hiện, đồng thời ghi trình duyệt và kích thước màn hình.

## Cần xác minh

Cần đo thêm với tập dữ liệu lớn đại diện và nhiều người dùng đồng thời. Kết quả HTTP của endpoint kiểm tra ở mốc 0 chỉ xác nhận nền tảng chạy local.
