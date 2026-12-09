# Trạng thái Sảnh Ô tô

Cập nhật ngày 09/12/2026.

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
- Đo hiệu năng API nghiệp vụ chờ mốc có endpoint và dữ liệu đại diện.

## Mốc kế tiếp

Triển khai lưu trữ PostgreSQL, tác vụ nhập dữ liệu và API nghiệp vụ theo hợp đồng Mốc 3. Dùng các ca nhập lại, giá và thông số có trạng thái, nguồn, danh mục và URL A/B làm cơ sở nghiệm thu khi nối frontend. [Tiêu chí nghiệm thu khi triển khai](DATA_CONTRACT.md#tiêu-chí-nghiệm-thu-khi-triển-khai).
