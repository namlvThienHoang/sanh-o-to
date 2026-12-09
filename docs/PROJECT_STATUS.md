# Trạng thái Sảnh Ô tô

Cập nhật ngày 09/12/2026.

## Mốc 4 · PostgreSQL, nhập dữ liệu và API đọc

Đã triển khai backend Windows theo [hợp đồng Mốc 3](DATA_CONTRACT.md) tại `591852d`. Migration `20261209025428_CreateVehicles` tạo bảng hồ sơ. Tác vụ nhập và ba tuyến đọc dùng project ASP.NET Core và cấu hình kết nối PostgreSQL hiện có. [Thiết kế lưu trữ](ARCHITECTURE.md#lưu-trữ-và-api-đọc-mốc-4) · [Lệnh chạy Windows](../README.md#thiết-lập-backend-mốc-4-trên-windows).

### Migration và nhập trên PostgreSQL local

- Chạy validator bằng Node.js 24.19.0, đạt cả 8 JSON. Khôi phục `dotnet-ef` 10.0.16 và build Release bằng .NET SDK 10.0.401, 0 cảnh báo và 0 lỗi.
- Áp dụng migration thành công lên database thử nghiệm rỗng trên PostgreSQL 18.7, cổng loopback 55432. Lần đầu Npgsql ghi log vì truy vấn bảng lịch sử khi bảng chưa tồn tại, sau đó tạo bảng, áp dụng migration và thoát mã 0. EF Core xác nhận model khớp migration.
- Hai lượt nhập bộ chuẩn trên database rỗng cho kết quả sau.

| Lượt | Đầu ra | Đối chiếu PostgreSQL |
| --- | --- | --- |
| Nhập lần đầu | `{"created":8,"updated":0,"unchanged":0}` | 8 hàng, gồm 3 Sedan, 2 SUV/Crossover và 3 MPV. |
| Nhập lại cùng bộ | `{"created":0,"updated":0,"unchanged":8}` | 8 hàng, toàn bộ nội dung và khóa chuẩn hóa trùng với lượt đầu. |

Các lô thử sai tham chiếu nguồn, trùng ID, cận giá đảo và đổi đời đã xác minh trên ID cũ đều trả mã thoát 1. Một trigger tạm gây lỗi khi ghi hồ sơ Vios trong lô cập nhật hai xe và xác nhận giao dịch lùi toàn bộ. So sánh tất cả hàng trong PostgreSQL và gọi lại HTTP cho hồ sơ thử sau lỗi. Lô con hợp lệ trả `{"created":0,"updated":2,"unchanged":0}`, vẫn có 8 hồ sơ, trả `productionYear: null` cho hồ sơ đã bỏ trường và giữ hồ sơ vắng trong lô. Đã nhập lại bộ chuẩn sau thử nghiệm.

Dữ liệu thử bổ sung dung tích đã xác minh cho Xpander cập nhật đúng ID hiện có. Dữ liệu thử cho đời khác tạo ID mới và cả hai URL chi tiết trả đúng hồ sơ. Sau khi hoàn tất các ca thử, kho thử nghiệm đã trở về đúng 8 hồ sơ từ bộ chuẩn.

### Ca HTTP đã chạy

| Nhóm kiểm tra | Kết quả quan sát |
| --- | --- |
| `/health` và `/health/db` | `/health` trả `200 ok`. `/health/db` trả `200 ok` khi kết nối thật, `503 not_configured` khi thiếu cấu hình và `503 unavailable` khi dùng cổng không có máy chủ. |
| Danh mục | Kho rỗng trả `items: []` và `total: 0`. Sau nhập trả đủ 8 theo thứ tự ổn định, nhóm Sedan/SUV/MPV lần lượt 3/2/3. Đạt `MAZDA`, từ khóa có dấu, `cx 5`, `vinfast vf8`, `q=mazda&nhom=suv`, tìm vô nghiệm, từ khóa rỗng sau chuẩn hóa và bỏ tham số lặp hoặc nhóm sai. |
| Chi tiết | Đối chiếu 8 phản hồi HTTP 200 với JSON nguồn. Carnival giữ `conflict`, bỏ hai cận và trả hai quan sát 1.569.000.000 và 1.409.000.000 VND. Xpander giữ MY 2027 và năm sản xuất 2026 ở hai trường, 77,2 kW xấp xỉ từ 105 PS, dung tích `unknown`. VF 8 giữ pin khả dụng 60,13 kWh (`usable`), dung tích `not_applicable`. Vios giữ phạm vi Toyota Nankai. Cả 8 ảnh trả `null`. |
| URL chi tiết | Cả 4 ID cũ trả `200 legacy` với lý do và gợi ý đúng. Database rỗng trả `replacement: null`. ID lạ trả `404 not_found`. ID mã hóa trong URL được giải mã một lần khi tra và khi trả `requestedId`. |
| So sánh | Xpander/VF 8 trả `200 ready` theo đúng A/B, kể cả sau khi đảo hoặc gọi lại. Đạt ca ID cũ ở A, ở B và cả hai ô. Giữ riêng gợi ý trong `needs_confirmation`, kể cả khi hai ứng viên cùng ID. ID lạ hoặc thiếu hồ sơ thay thế trả `unavailable` và giữ hai ô. |
| Tham số so sánh | Thiếu, lặp ở A hoặc B, rỗng, sai cú pháp và trùng ID đều trả HTTP 400, với `invalid_pair` và đúng mã lý do. |

## Mốc 3 · Hợp đồng dữ liệu

Đã ghi [hợp đồng dữ liệu](DATA_CONTRACT.md) dựa trên commit Mốc 2 `3ba1fe6`, các kiểu và luồng frontend hiện tại. Hợp đồng mô tả dữ liệu trả cho danh mục, chi tiết, so sánh, các trạng thái theo từng giá trị và cách gắn nguồn. Giá dùng số nguyên VND. Đời xe và năm sản xuất theo phạm vi có trường riêng. Ảnh thiếu quyền tái sử dụng xuất dưới dạng rỗng.

**Quyết định Mốc 3.** Danh mục tìm theo hãng hoặc mẫu, chuẩn hóa dấu và lọc nhóm đồng thời với từ khóa. URL chi tiết cũ giải thích chênh lệch cấu hình hoặc tình trạng xác minh đời xe rồi đưa liên kết hồ sơ hiện có. URL so sánh giữ vị trí A/B và yêu cầu xác nhận cặp thay thế trước khi mở URL mới. Nhập lại theo ID bất biến trong một giao dịch. Lần nhập lại cùng bộ tám JSON phải có 0 hồ sơ mới và 0 thay đổi nghiệp vụ.

**Kiểm tra.** `node data/validate-vehicles.mjs` đạt cho cả 8 hồ sơ. Đối chiếu đủ tám hồ sơ với hợp đồng, gồm 3 giá đơn, 4 khoảng giá theo màu, 1 giá xung đột, 1 đời xe đã xác minh, 3 năm sản xuất có phạm vi và 8 ảnh rỗng. [Bảng đối chiếu](DATA_CONTRACT.md#đối-chiếu-đủ-tám-hồ-sơ-mốc-2).

**Còn bỏ ngỏ.** Tên tuyến API và cấu trúc PostgreSQL sẽ được chốt khi triển khai. Cần làm rõ cách giữ phiên bản bộ nguồn, cách chọn bản đại diện khi có nhiều đời và bổ sung các bằng chứng đã liệt kê trong hợp đồng. [Các điểm còn bỏ ngỏ](DATA_CONTRACT.md#còn-bỏ-ngỏ).

## Mốc 2 · Bộ JSON nguồn đã kiểm tra

Bộ [data/vehicles](../data/vehicles/) có tám hồ sơ cấu hình Việt Nam gồm 3 Sedan, 2 SUV/Crossover và 3 MPV. Đã xác minh hãng, mẫu, phiên bản của 8/8 cấu hình và giá tham khảo của 7/8. Bốn hồ sơ có khoảng giá theo màu. Xpander AT Premium là cấu hình duy nhất đã xác minh được model year (MY27) và còn thiếu dung tích xi lanh chính xác. Kia Carnival còn chờ xác nhận phạm vi áp dụng của hai mức giá. Có 0/8 hồ sơ đã xác minh đồng thời đời xe, giá và toàn bộ thông số so sánh áp dụng. Chưa có ảnh nào đủ căn cứ tái sử dụng. [Bảng đối chiếu và quy ước JSON](VEHICLE_DATA.md#bộ-json-nguồn-mốc-2).

Đối chiếu các trường theo trang chi tiết và bảng so sánh trong `web/lib/vehicles.ts`. Cả bốn ID mẫu cần xử lý ở mốc tích hợp. Hai mẫu chuyển phiên bản đại diện là CX-5 2.0L Luxury và VF 8 Thế hệ mới Comfort. Các thay đổi Mốc 2 nằm trong dữ liệu nguồn, lệnh kiểm tra và tài liệu.

Chạy `node data/validate-vehicles.mjs` bằng Node.js 24.19.0. Cả 8 JSON đọc được, tên file khớp ID, ID duy nhất, kiểu số và đơn vị hợp lệ, cận giá nguyên VND đúng thứ tự và các giá trị đã xác minh đều trỏ tới nguồn có ngày kiểm tra và phạm vi.

## Mốc 1 · Prototype đã chạy local

Chủ dự án xác nhận ngày 09/12/2026 đã duyệt hướng giao diện Mốc 1 tại commit `21f3662`. Giao diện và các luồng đã nghiệm thu là cơ sở cho mốc tích hợp.

Đã hoàn thành bốn màn hình tiếng Việt với bốn hồ sơ mẫu thuộc ba nhóm xe. Frontend đọc dữ liệu trong `web/lib/vehicles.ts` và phục vụ ảnh WebP cùng phông chữ từ `web/public/`. Chi phí dịch vụ chạy prototype là 0 đồng. Khi bắt đầu Mốc 1, nhánh `main` theo dõi `origin/main` và cây làm việc sạch.

### Build và chạy trên Windows

```powershell
npm.cmd --prefix web run build
npm.cmd --prefix web run start -- --hostname 127.0.0.1
```

Build production và kiểm tra TypeScript thành công với phiên bản đã khóa. Trang chủ và bốn hồ sơ được tạo tĩnh. Danh mục và so sánh đọc tham số URL khi mở trang. [Trang chủ local](http://127.0.0.1:3000/) · [Cặp Mazda3 và Mazda CX-5 đã kiểm tra](http://127.0.0.1:3000/so-sanh?a=mazda-3-premium-2025&b=mazda-cx5-signature-2025).

### Kiểm tra thực tế của Mốc 1

Chạy Chrome headless 158.0.8127.108 trên Windows với Playwright. Hai khung nhìn là 1440 × 900 và 390 × 844 CSS px, DPR 1.

| Thao tác | Kết quả quan sát |
| --- | --- |
| Tìm “mazda” từ trang chủ bằng bàn phím; chọn lần lượt ba nhóm từ trang chủ | Danh mục giữ từ khóa và trả 2 hồ sơ Mazda. Sedan có 1 kết quả, SUV/Crossover có 2, MPV có 1. Nút trước/sau trên ảnh bìa đổi đúng hồ sơ. |
| Chọn Mazda3 trong danh mục, mở chi tiết CX-5 rồi thêm xe thứ hai | Lựa chọn còn nguyên khi chuyển trang. Nút mở bảng bị khóa khi mới có một xe và hoạt động khi đủ hai xe. Bảng có liên kết tới từng hồ sơ. |
| Thử chọn thêm Carnival, bỏ xe bằng thanh lựa chọn và bằng nút trong chi tiết | Có hướng dẫn bỏ một xe đang chọn. Số xe cập nhật và có thể chọn cặp mới. |
| Tìm từ khóa vô nghiệm; kết hợp từ khóa VF 8 với nhóm SUV rồi chuyển sang Sedan | Hiện đúng số kết quả, trạng thái rỗng và thao tác xóa bộ lọc về cả 4 hồ sơ. |
| Tải lại trang so sánh; mở cùng URL trong ngữ cảnh trình duyệt mới | Hiện đúng Mazda3 và CX-5 theo thứ tự URL, kể cả khi phiên mới chưa chọn xe. |
| Mở URL thiếu cả cặp, thiếu một ID, sai ID, trùng hai ID hoặc lặp tham số | Có giải thích và đường về danh mục. |
| Mở bảng Mazda3–VF 8 | Giá khoảng, giá đơn và hai trạng thái “Chưa có dữ liệu”, “Không áp dụng” hiển thị theo từng tiêu chí. |
| Dùng Tab, Enter, Space | Đi theo liên kết bỏ qua điều hướng tới ô tìm kiếm, gửi tìm kiếm, chọn xe, mở bảng và chuyển focus đến liên kết hồ sơ đầu cột. |
| Kiểm tra lần cuối cả bốn loại màn hình | Tất cả ảnh trên các trang đã thử giải mã thành công. Không ghi nhận tài nguyên trả HTTP lỗi, lỗi JavaScript, lỗi/cảnh báo console hoặc tràn ngang toàn trang. |

### Ảnh nghiệm thu

Ảnh toàn trang từ bản production sau tinh chỉnh. Sau lượt xem đầu đã chỉnh ngắt dòng tiêu đề mobile, dùng STIX Two Text với bộ dấu tiếng Việt, tăng chiều cao ảnh trong bảng desktop và căn liên kết hồ sơ mobile theo tên phiên bản hai dòng. Đã build lại, chạy lại luồng và xem lại cả bốn ảnh.

| Màn hình | Desktop | Mobile |
| --- | --- | --- |
| Trang chủ | [1440 px](screenshots/moc-1/trang-chu-1440.png) | [390 px](screenshots/moc-1/trang-chu-390.png) |
| So sánh | [1440 px](screenshots/moc-1/so-sanh-1440.png) | [390 px](screenshots/moc-1/so-sanh-390.png) |

**Còn cần xác minh** trên điện thoại cảm ứng thật, Safari/iOS và bằng trình đọc màn hình. Kết quả đối chiếu giá, cấu hình và quyền sử dụng ảnh được ghi ở Mốc 2.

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
| PostgreSQL | Dòng mục tiêu 18.x. Mốc 4 xác minh bằng PostgreSQL 18.7 trên Windows. |

## Kiểm tra thực tế của Mốc 0

| Lệnh hoặc thao tác đã chạy | Kết quả |
| --- | --- |
| `git init -b main`, `git status --short --branch`, `git remote -v`, `git check-ignore` | Nhánh `main` local, danh sách remote trống. Thư mục build và biến môi trường local được bỏ qua. |
| `npm.cmd install`, `npm.cmd ci`, `npm.cmd run build`, `npm.cmd ls --depth=0` trong `web/` | Tạo lockfile, cài lại từ lockfile và build thành công. Route `/` được tạo tĩnh. |
| Mở bản production trên `http://127.0.0.1:3000/` bằng Chrome headless 158.0.8127.108 | HTTP 200. Kiểm tra được `lang="vi"`, tiêu đề và H1 “Sảnh Ô tô”, cùng CSS do Tailwind tạo. |
| `dotnet tool restore`, `dotnet tool run dotnet-ef --version` | Khôi phục và chạy được dotnet-ef 10.0.16. |
| `dotnet restore SanhOto.slnx`, `dotnet build SanhOto.slnx -c Release --no-restore` | Build Release thành công, 0 cảnh báo và 0 lỗi. |
| Chạy DLL Release và kiểm tra qua HTTP | `GET /health` trả 200 và `{"status":"ok"}`. `GET /health/db` trả 503 và `{"status":"not_configured"}` khi thiếu cấu hình. |
| `dotnet run --project api/SanhOto.Api -c Release --no-build --launch-profile http` với cấu hình mẫu | `GET /health` trả 200. `GET /health/db` trả 503 và `{"status":"unavailable"}` khi chưa có máy chủ ở cổng 5432. |

## Mốc kế tiếp

Tích hợp frontend với API và nghiệm thu lại luồng danh mục, chi tiết, so sánh, xác nhận thay thế ID cũ và trạng thái ảnh trống trên desktop/mobile. Đo riêng hiệu năng API và thời gian phản hồi giao diện với tập dữ liệu đại diện. [Tiêu chí nghiệm thu](DATA_CONTRACT.md#tiêu-chí-nghiệm-thu-khi-triển-khai).
