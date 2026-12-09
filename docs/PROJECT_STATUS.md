# Trạng thái Sảnh Ô tô

## Danh mục 30 hồ sơ · 09/12/2026

- Giữ tám ID đang dùng và bổ sung 22 cấu hình tại Việt Nam. Danh mục có 6 Sedan, 13 SUV/Crossover, 6 MPV, 2 Hatchback và 3 Bán tải. [Phiên bản, nguồn, trường còn thiếu và prompt](CATALOG_30.md).
- Validator đạt 30/30. .NET Release build đạt 0 cảnh báo và 0 lỗi. Next.js build production và khởi động thành công. Chạy Next.js và API trên Windows, PostgreSQL trên Docker Desktop.
- Kiểm thử trên Compose project riêng `sanh-o-to-catalog-local` (cổng DB 55439). Nhập tám JSON gốc trên migration đầu, sau đó áp dụng migration mở rộng nhóm. Lần đầu nhập bộ mới trả `{"created":22,"updated":8,"unchanged":0}`. Lần thứ hai trả `{"created":0,"updated":0,"unchanged":30}`. Nhập lại lô chỉ có Xpander trả một hồ sơ không đổi, danh mục vẫn có đủ 30 ID duy nhất.
- API danh mục trả 30 hồ sơ và cả 30 phản hồi chi tiết khớp JSON. Bộ lọc từng nhóm đúng số lượng, Mazda kết hợp bộ lọc SUV còn một hồ sơ. Cặp Xpander–VF 8 trả `ready` với Xăng và Điện. Cả 60 URL WebP trả HTTP 200, giải mã được và có đúng kích thước.
- Chrome 158.0.8127.108 ở 1440 × 900 hiển thị trang chủ, danh mục, chi tiết Xpander và VF 8, và bảng so sánh. Cuộn hết danh mục tải đủ 30 ảnh bản 480 px. Vùng ảnh giữ kích thước qua lúc tải, thân xe nằm trọn trong khung và nhãn AI có mặt trên bốn màn hình. Lọc Bán tải rồi tìm Ford còn một xe. Xpander hiện 662 triệu đồng và dung tích “Chưa có dữ liệu”. VF 8 hiện 480 km (NEDC). Không ghi nhận lỗi JavaScript hoặc tràn ngang trong lượt cuối.
- Bản kiểm thử local dùng web `127.0.0.1:3008` và API `127.0.0.1:5168`. README hướng dẫn chạy lại theo cổng mặc định nếu các tiến trình kiểm thử đã dừng.

## Tệp bàn giao

- Dữ liệu trong `data/vehicles/` và validator `data/validate-vehicles.mjs`. Ảnh 1200 × 800 và 480 × 320 px trong `web/public/images/vehicles/` theo ID.
- API cập nhật `SanhOtoDbContext.cs`, `VehicleEndpoints.cs` và migration `ExpandVehicleGroups`, gồm designer và model snapshot.
- Frontend cập nhật `web/lib/vehicles.ts`, `web/components/vehicle-ui.tsx`, `web/app/globals.css`, trang chi tiết và trang so sánh. Tài liệu cập nhật README, PRODUCT, UI_UX, VEHICLE_DATA, ARCHITECTURE, DATA_CONTRACT, PROJECT_STATUS và bổ sung CATALOG_30.

Cập nhật ngày 09/12/2026.

## Môi trường local sau khi chuyển sang Compose

Next.js production và API .NET Release chạy trực tiếp trên Windows ở cổng 3000 và 5160. Docker Desktop chạy PostgreSQL 18.7 từ `compose.yaml`, cổng loopback 55436 và volume `sanh-o-to_postgres-data`. Đã migrate và nhập tám JSON chuẩn vào container. Sau khi dừng cụm PostgreSQL Windows cũ, `/health/db` vẫn trả `ok`, API trả tám hồ sơ và danh mục hiển thị đủ tám thẻ. Số đo Mốc 5 bên dưới được ghi trước khi chuyển sang Compose. [Cách chạy local](../README.md#chạy-trên-windows).

## Xác minh bản clone sạch và điều tra TTFB

Ngày 09/12/2026, chạy lại [README](../README.md#chạy-mốc-5-trên-windows) trong bản clone riêng từ `ac6e323f337d40f8792f12e4fd039e7c12c8d05e` với các thay đổi cấu hình và tài liệu của lượt này. Bản clone tự tạo `.env`, chạy PostgreSQL 18.7 qua Compose project `sanh-o-to-local-verify-20261209` và volume mới cùng tên với hậu tố `_postgres-data` trên cổng 55438. Next.js production chạy trên cổng 3001, API .NET Release chạy trên cổng 5161. Phiên đang dùng trên cổng 3000, 5160 và 55437 tiếp tục hoạt động.

- Validator đạt 8/8. Restore dotnet-ef 10.0.16 và build Release đạt 0 cảnh báo, 0 lỗi. EF ghi lỗi truy vấn bảng lịch sử lúc database còn trống rồi áp dụng migration `20261209025428_CreateVehicles` thành công. Import trả `{"created":8,"updated":0,"unchanged":0}`. PostgreSQL và API cùng xác nhận 8 hồ sơ.
- `/health` và `/health/db` đều trả 200 và `ok`. `npm ci`, build production và `next start` thành công. Chrome mở đủ trang chủ, danh mục, chi tiết Xpander và so sánh Xpander–VF 8. Tìm Mazda được hai xe, lọc SUV/Crossover còn CX-5, từ khóa vô nghiệm hiện thông báo và chọn hai xe mở đúng bảng so sánh.
- Máy Windows 10 Pro build 19045, Intel Core i5-4460S, 4 nhân và 15,91 GiB RAM nhìn thấy. Node.js 24.19.0, npm 11.17.0, Next.js 16.5.1, .NET SDK 10.0.401 và runtime 10.0.12, Docker Desktop 4.88.1, Docker Compose 5.4.0, Chrome 158.0.8127.108.

### TTFB danh mục và chi tiết Xpander

TTFB là `PerformanceNavigationTiming.responseStart`, tính từ lúc bắt đầu điều hướng đến byte phản hồi đầu tiên. Chrome headless dùng 1440 × 900, DPR 1, một tab và hồ sơ tạm mới mỗi lượt chạy. Cache trình duyệt bật và được dùng lại. Lượt lặp lại dùng đúng script chuỗi cũ với hai chu kỳ làm nóng. Đối chứng hai route đổi thứ tự theo cặp, qua `about:blank` giữa các lượt và làm nóng năm lần mỗi trang. A/B xen kẽ theo chu kỳ của chuỗi cũ trên cùng tiến trình Next.js, thay đổi duy nhất là chặn URL RSC chi tiết xe (`/xe/*?_rsc=*`) từ Chrome cho nhánh B. p95 là mẫu thứ `ceil(0,95 × n)`.

| Lượt đo | Mẫu mỗi trang | Danh mục median / p95 (ms) | Xpander median / p95 (ms) | Lỗi danh mục / Xpander |
| --- | ---: | ---: | ---: | ---: |
| Tham chiếu tại `ac6e323` | 10 | 15,75 / 36,70 | 34,05 / 42,20 | 0 / 0 |
| Chạy lại chuỗi cũ, không gắn trace | 10 | 32,80 / 51,40 | 70,00 / 117,30 | 0 / 0 |
| Đối chứng chỉ hai route, không gắn trace | 30 | 33,65 / 74,90 | 28,70 / 103,00 | 0 / 0 |
| Đối chứng chỉ hai route, có trace | 30 | 31,05 / 58,00 | 26,15 / 67,80 | 0 / 0 |
| A · Tải trước chi tiết như bình thường | 10 | 31,75 / 49,80 | 59,40 / 91,30 | 0 / 0 |
| B · Chặn tải trước chi tiết ở Chrome | 10 | 33,25 / 70,30 | 25,75 / 37,70 | 0 / 0 |

API đo riêng bằng Node.js, 5 lượt làm nóng và 50 request tuần tự mỗi tuyến. Sau khi nhận hết body, median/p95 của danh mục là 15,36/21,87 ms và chi tiết là 14,13/21,23 ms. Cả hai tuyến đều có 50/50 HTTP 200 và phản hồi đúng.

Trace tạm chạy ngoài cây mã nguồn và ghép từng tài liệu HTML với các request Undici của nó. Bộ đếm xác nhận đúng một request API trên từng lượt HTML đo được của mỗi route. Khoảng chờ API tính từ `undici:request:create` đến khi nhận hết body tại `undici:request:trailers`. Khoảng sau API tính từ mốc đó đến `ServerResponse.writeHead`. Khoảng sau API gồm cả xử lý JSON và dựng phản hồi nên thời gian render thuần vẫn chưa được tách.

| Trace A/B | Danh mục A median / p95 (ms) | Xpander A median / p95 (ms) | Danh mục B median / p95 (ms) | Xpander B median / p95 (ms) |
| --- | ---: | ---: | ---: | ---: |
| Chờ hết body API | 9,91 / 17,43 | 28,42 / 59,13 | 13,93 / 41,36 | 10,75 / 17,62 |
| Gửi header tới API → nhận header từ API | 6,87 / 15,21 | 25,71 / 52,99 | 10,88 / 38,17 | 7,76 / 15,82 |
| Hết body API → Next.js chuẩn bị header HTML | 5,51 / 14,92 | 9,48 / 14,20 | 7,12 / 9,90 | 6,26 / 9,72 |

Khi mở Xpander ngay sau danh mục theo chuỗi cũ, tải trước các trang xe tạo các request RSC riêng cùng gọi API. Trong A/B, lượt HTML Xpander có request API chồng với các lượt RSC ở 6/10 mẫu A và 0/10 mẫu B. Khi chặn tải trước ở Chrome, chênh lệch median TTFB đảo từ Xpander chậm hơn 27,65 ms sang nhanh hơn 7,50 ms, đồng thời khoảng chờ API của Xpander giảm. Kết quả xác định tải trước cạnh tranh với lượt mở chi tiết là nguyên nhân chính của chênh lệch tái hiện trong chuỗi này. Trace chưa phân giải thời gian chờ thành lập lịch Windows, xử lý .NET và truy vấn SQL. Tiến trình gắn trace đã dừng sau khi đo.

**Mốc kế tiếp.** Đánh giá cách giới hạn tải trước các liên kết xe trong danh mục, đo lại cả luồng bấm liên kết bình thường và điều hướng trực tiếp trước khi quyết định đổi hành vi.

**Giới hạn và phần còn cần xác minh.** Số đo dùng tám hồ sơ thật chưa có ảnh, trên cùng máy qua loopback, với một người thao tác. Tải trước có thể tự phát sinh nhiều request đồng thời. Chưa đo thêm dữ liệu, người dùng đồng thời, mạng từ xa hay cache lạnh. Safari/iOS và VoiceOver vẫn ở trạng thái chưa xác minh.

## Mốc 5 · Tích hợp và nghiệm thu local

Ngày 09/12/2026, nghiệm thu trên Windows với backend `be73750` và giao diện gốc `21f3662`. Cây làm việc sạch trước khi tích hợp. Bốn route Next.js đã chuyển sang đọc API phía server. [Chạy frontend và backend](../README.md#chạy-mốc-5-trên-windows) · [Trang chủ local](http://127.0.0.1:3000/) · [Mở bảng Xpander–VF 8](http://127.0.0.1:3000/so-sanh?a=mitsubishi-new-xpander-at-premium-my27-vn&b=vinfast-vf8-the-he-moi-comfort-vn-01).

### Build và dữ liệu

- `node data/validate-vehicles.mjs` đạt 8/8. Build `dotnet build SanhOto.slnx -c Release --no-restore` bằng SDK 10.0.401 đạt 0 cảnh báo, 0 lỗi. API chạy từ binary Release với môi trường Production trên loopback cổng 5160.
- PostgreSQL 18.7 chạy riêng trên `127.0.0.1:55435`. Áp dụng migration Mốc 4 và nhập tám JSON chuẩn vào database `sanh_o_to`. Lần nhập trả `{"created":8,"updated":0,"unchanged":0}`. Kiểm tra kho rỗng bằng database `sanh_m5_empty` đã migrate riêng. Cuối lượt, API phục vụ lại tám hồ sơ và `/health/db` trả `ok`.
- Node.js 24.19.0, npm 11.17.0 và cây package theo lockfile. `npm.cmd --prefix web run build` đạt biên dịch và TypeScript với Next.js 16.5.1. Cả bốn route là dynamic. Nghiệm thu bằng `next start` trên cổng 3000.

### Các luồng đã kiểm tra trên Chrome

| Luồng | Kết quả quan sát |
| --- | --- |
| Tìm và lọc | Từ trang chủ gửi `MAZDA` bằng Enter được hai xe. Chọn SUV/Crossover giữ từ khóa và còn CX-5. Danh mục đủ tám hồ sơ, Sedan/SUV/MPV lần lượt 3/2/3. Đạt `cx 5`, `vinfast vf8`, từ khóa vô nghiệm, từ khóa lặp và nhóm sai. |
| Chi tiết và nguồn | Mở đủ tám URL thật. Đối chiếu chữ hiển thị của ba giá đơn, bốn khoảng giá theo màu, một giá chờ xác minh và URL các tài liệu nguồn với JSON. Xpander ghi đời 2027 và sản xuất 2026 riêng. Vios giữ phạm vi Toyota Nankai Hải Phòng. Bấm giá trị công suất Xpander và pin VF 8 ở bảng để đến đúng trường, rồi đến đúng nguồn. |
| Cặp xe thật | Mở Xpander–VF 8 theo cả hai thứ tự, tải lại và mở trong hai phiên mới. Chỗ trống dung tích Xpander hiện “Chưa có dữ liệu”, VF 8 hiện “Không áp dụng”. Giữ ≈ 77,2 kW (105 PS) và 60,13 kWh khả dụng. |
| URL mẫu | Mở cả bốn URL chi tiết cũ. Từng trang giữ URL, giải thích và đưa liên kết đúng phiên bản. Thử từng ID cũ ở cả A và B, hai ID cũ trong một cặp, một ID lạ và hai ứng viên trùng ID theo hai thứ tự. Cặp trùng khóa nút xác nhận. Kho rỗng hiện lý do khi thiếu hồ sơ gợi ý. |
| Lựa chọn trong phiên | Nạp giá trị sessionStorage dạng Mốc 1 cho CX-5 Signature AWD và VF 8 Plus. Tên phiên bản cũ còn trên thanh chọn. Mở gợi ý, quay lại và về danh mục giữ nguyên giá trị đã lưu. Chọn “Mở cặp thay thế” mới mở URL hai ID thật và lưu đúng A/B. |
| Lỗi và thử lại | Thử chi tiết ID lạ, URL so sánh thiếu, lặp A/B, trống, sai cú pháp, trùng ID. Danh mục trên kho rỗng có thông báo riêng. Dừng tiến trình API rồi mở cả bốn màn hình trong bốn tab. Mỗi tab báo lỗi tải và có “Thử lại”. Bật lại API, bấm từng liên kết và xác nhận đúng nội dung, kể cả từ khóa, nhóm và cặp trên URL. |
| Bàn phím và tài nguyên | Tab → liên kết bỏ qua điều hướng → ô tìm. Enter gửi tìm kiếm, Space chọn xe ở danh mục và chi tiết, Enter mở bảng, Tab từ vùng bảng đến liên kết hồ sơ đầu. Trong các ca nghiệm thu, 0 request ảnh xe khi `image: null`, 0 lỗi JavaScript. Đối chiếu trong Chrome xác nhận trình duyệt chỉ gọi Next.js để lấy hồ sơ. |

### Ảnh nghiệm thu Mốc 5

Ảnh toàn trang từ Chrome headless 158.0.8127.108, DPR 1. Đã xem cả hai kích thước, căn lại liên kết đầu cột cho tên xe hai dòng trên mobile, gắn liên kết nguồn trực tiếp vào giá trị để tránh ký hiệu rơi xuống dòng và gộp nhà xuất bản bị lặp ở năm sản xuất. Đã build, chụp và xem lại tám ảnh cuối. Cả bốn màn hình vừa chiều ngang khung nhìn.

| Màn hình | 1440 × 900 | 390 × 844 |
| --- | --- | --- |
| Trang chủ | [Desktop](screenshots/moc-5/trang-chu-1440.png) | [Mobile](screenshots/moc-5/trang-chu-390.png) |
| Danh mục | [Desktop](screenshots/moc-5/danh-muc-1440.png) | [Mobile](screenshots/moc-5/danh-muc-390.png) |
| Chi tiết Xpander | [Desktop](screenshots/moc-5/chi-tiet-1440.png) | [Mobile](screenshots/moc-5/chi-tiet-390.png) |
| So sánh Xpander–VF 8 | [Desktop](screenshots/moc-5/so-sanh-1440.png) | [Mobile](screenshots/moc-5/so-sanh-390.png) |

### Đường cơ sở hiệu năng với tám hồ sơ

Máy Windows 10 Pro 10.0.19045, Intel Core i5-4460S 2,90 GHz, 4 bộ xử lý logic, RAM hệ điều hành nhìn thấy 15,91 GiB. API, database, Next.js và Chrome cùng máy. Hai phép đo chạy riêng. Phân vị lấy mẫu thứ `ceil(p × n)` sau khi sắp xếp.

**HTTP API**. Client Node.js gọi loopback trực tiếp, lần lượt qua bốn endpoint. Làm nóng 20 lần mỗi endpoint, sau đó ghi 200 lần mỗi endpoint, mức đồng thời 1. Thời gian từ trước `fetch` đến khi nhận hết body, kiểm tra HTTP 200 và kết quả sau mỗi lượt.

| Kịch bản | p50 (ms) | p95 (ms) |
| --- | ---: | ---: |
| Danh mục 8 hồ sơ | 15,37 | 17,39 |
| Danh mục `q=mazda&nhom=suv` | 15,21 | 17,86 |
| Chi tiết Xpander | 15,31 | 17,08 |
| So sánh Xpander–VF 8 | 15,65 | 17,78 |

**Giao diện**. Chrome headless 1440 × 900, một tab, mức đồng thời 1, tài nguyên trình duyệt được dùng lại. Mỗi chu kỳ bắt đầu ở danh mục, gửi `mazda` bằng Enter, sau đó bấm SUV/Crossover. Làm nóng 5 chu kỳ, ghi 40 chu kỳ. Bắt đầu tại sự kiện keydown hoặc click. Dừng ở callback khung hình kế tiếp sau khi quan sát đúng URL, đúng số thẻ và tên thẻ đầu nằm trong khung nhìn. Phép đo bao gồm điều hướng, đọc dữ liệu và hiển thị. Sai số phụ thuộc nhịp vẽ của trình duyệt.

| Từ thao tác đến kết quả | p50 (ms) | p95 (ms) |
| --- | ---: | ---: |
| Enter tìm Mazda → hai hồ sơ | 84,60 | 116,70 |
| Bấm SUV/Crossover → một CX-5 | 41,90 | 56,30 |

Các số liệu trên chỉ đại diện cho tám hồ sơ thật ở local, sau làm nóng. Chưa đo dữ liệu lớn, nhiều người đồng thời, máy chủ từ xa hoặc mạng di động.

**Còn cần xác minh.** Điện thoại cảm ứng thật, Safari/iOS và trình đọc màn hình. Về dữ liệu, giá Carnival, đời xe của bảy cấu hình, dung tích Xpander MY27 và quyền tái sử dụng ảnh của tám hồ sơ tiếp tục chờ bằng chứng.

## Mốc 4 · PostgreSQL, nhập dữ liệu và API đọc

Đã triển khai backend Windows theo [hợp đồng Mốc 3](DATA_CONTRACT.md) tại `591852d`. Migration `20261209025428_CreateVehicles` tạo bảng hồ sơ. Tác vụ nhập và ba tuyến đọc dùng project ASP.NET Core và cấu hình kết nối PostgreSQL hiện có. [Thiết kế lưu trữ](ARCHITECTURE.md#lưu-trữ-và-api-đọc-mốc-4) · [Lệnh chạy Windows](../README.md#thiết-lập-postgresql-và-api-trên-windows).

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

Chủ dự án review giao diện Mốc 5 trên local và đối chiếu các mục còn cần xác minh. Bộ ảnh và đường cơ sở ở đầu tài liệu dùng để so sánh khi có thêm dữ liệu hoặc thay đổi giao diện.
