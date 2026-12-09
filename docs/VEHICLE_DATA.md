# Dữ liệu xe của Sảnh Ô tô

## Bộ dữ liệu 30 hồ sơ

Xem [danh sách phiên bản, nguồn, trường còn thiếu và prompt ảnh](CATALOG_30.md). Bộ dữ liệu giữ tám ID cũ, bổ sung 22 phiên bản và thêm nhóm Hatchback, Bán tải cùng hệ truyền động Hybrid. Giá ở mỗi hồ sơ là giá niêm yết hoặc giá bán lẻ khuyến nghị theo kỳ ghi trong nguồn. Các thông số hybrid ghi rõ động cơ, mô-tơ hay công suất kết hợp nếu có. Tầm hoạt động điện ghi chu trình của hãng khi có công bố.

## Đã chốt

- Mỗi hồ sơ đại diện cho một hãng, mẫu, phiên bản và đời xe cụ thể tại Việt Nam. MVP hiển thị một phiên bản đại diện mỗi mẫu.
- Cấp định danh bất biến cho từng hồ sơ. Dùng định danh đó để tra cứu khi mở URL chi tiết và URL so sánh. Thêm đời mới bằng một hồ sơ mới để đường dẫn cũ vẫn mở đúng hồ sơ cũ.
- Lưu nguồn dữ liệu chính tại `data/vehicles/` dưới dạng JSON, mỗi hồ sơ một file. Nhập vào PostgreSQL để phục vụ truy vấn qua API. Đối chiếu bằng định danh khi nhập lại để cập nhật đúng hồ sơ và tránh sinh bản sao.
- Dùng giá niêm yết tham khảo do hãng công bố tại Việt Nam. Lưu giá bằng VND, kèm URL nguồn và ngày kiểm tra. Nếu giá phụ thuộc màu, lưu và hiển thị khoảng giá cùng lý do.
- Lưu nguồn ảnh và thông số gắn với hồ sơ phù hợp. Chuẩn hóa đơn vị theo tiêu chí trước khi so sánh.
- “Chưa có dữ liệu” dùng khi chưa tìm được giá trị đáng tin cậy. “Không áp dụng” dùng khi hồ sơ không có tiêu chí đó về bản chất. Hai trạng thái cần được biểu diễn riêng.

## Bộ mẫu dùng riêng cho Mốc 1

Bốn hồ sơ Mazda3, Mazda CX-5, Kia Carnival và VinFast VF 8 trong [vehicles.ts](../web/lib/vehicles.ts) dùng giá, phiên bản và thông số minh họa. Mỗi định danh dẫn về một hồ sơ cụ thể. Giá lưu bằng VND, khi đối chiếu cùng hiển thị bằng triệu đồng. Dung lượng pin VF 8 minh họa giá trị chưa có dữ liệu; dung lượng pin của ba xe động cơ đốt trong minh họa tiêu chí không áp dụng. Mazda3 dùng khoảng giá theo màu và CX-5 dùng tên phiên bản dài.

Ảnh minh họa được tạo riêng bằng imagegen tích hợp, xuất WebP 1200 × 800 px trong [thư mục ảnh frontend](../web/public/images/). Bốn ảnh dùng cùng hướng chụp ba phần tư phía trước để dễ đối chiếu dáng xe.

<details>
<summary>Bộ prompt tạo ảnh minh họa</summary>

Mỗi prompt bắt đầu bằng “Photorealistic automotive magazine landscape photograph (3:2), no typography, no graphics or watermark, no people.” và kết thúc bằng “Place subject horizontally centered, car center at 56% of image height.”

| Tệp | Mô tả cảnh trong prompt |
| --- | --- |
| mazda3.webp | A glossy soul red Mazda3 sedan, current generation, in a front three-quarter view pointing left. Low and athletic, entire car including wheels visible occupying 78% of frame width. Parked on a cool grey paved viewpoint in the Vietnamese northern highlands. Dark layered forested mountains, cinematic warm late afternoon light, slightly hazy pale sky; the car glows striking crimson against a subdued dark olive landscape. Slightly low camera, refined commercial automotive photography. |
| cx5.webp | A metallic deep graphite grey Mazda CX-5 crossover photographed front three-quarter facing left, fully visible taking up 76% of frame width, parked on a coastal drive above a pale blue sea, muted soft blue-grey sky, native coastal grasses on headland, soft morning light, premium automotive magazine photograph. |
| carnival.webp | A metallic warm pearl-silver Kia Carnival modern family minivan, front three-quarter pointing left, all four corners in shot, vehicle occupies 76% of frame width. Modern minimalist Vietnamese civic architecture with sand-colored stone walls and refined geometry, sunlit warm neutral pavement and shadow, sophisticated automotive editorial photograph. |
| vf8.webp | A metallic ocean blue VinFast VF 8 electric crossover with distinctive silver V shaped front emblem and wing lights. Full vehicle front three-quarter facing left, 76% image width, parked on a quiet paved road by an evergreen pine forest in Da Lat. Soft overcast lighting, editorial car photography. |

</details>

## Bộ JSON nguồn Mốc 2

Bộ dữ liệu Việt Nam gồm tám cấu hình từ nguồn chính thức, mỗi mẫu một phiên bản đại diện. Ngày đối chiếu là 09/12/2026. Bảng dưới ghi mức độ xác minh của từng hồ sơ. Các số liệu thuộc đúng cấu hình trong cột phiên bản. Cột nhóm dùng phân loại của Sảnh Ô tô, trong đó Carnival thuộc MPV dù danh mục Kia xếp xe vào SUV.

| Hồ sơ JSON | Nhóm | Phiên bản | Đời xe và năm sản xuất | Giá tham khảo (VND) | Còn thiếu bằng chứng | Ảnh có quyền sử dụng |
| --- | --- | --- | --- | --- | --- | --- |
| [Mazda3](../data/vehicles/mazda3-sedan-15l-premium-vn-01.json) | Sedan | 1.5L Premium sedan | Chưa có model year | 719.000.000 | Model year | Chưa có |
| [Mazda CX-5](../data/vehicles/mazda-cx5-20l-luxury-vn-01.json) | SUV/Crossover | 2.0L Luxury | Chưa có model year | 789.000.000 | Model year | Chưa có |
| [Kia Carnival](../data/vehicles/kia-new-carnival-22d-signature-7s-vn-01.json) | MPV | New Carnival 2.2D Signature 7S tiêu chuẩn | Sản xuất 2026 theo bảng Kia. Chưa có model year | Chờ xác minh | Model year và phạm vi hai mức giá 1.569.000.000 và 1.409.000.000 | Chưa có |
| [VinFast VF 8](../data/vehicles/vinfast-vf8-the-he-moi-comfort-vn-01.json) | SUV/Crossover | Thế hệ mới Comfort | Ra mắt tháng 05/2026. Chưa có model year | 899.000.000–911.000.000 | Model year. Quãng đường NEDC chờ xác minh nếu bổ sung | Chưa có |
| [Toyota Vios](../data/vehicles/toyota-vios-15g-cvt-vn-01.json) | Sedan | 1.5G-CVT | Đại lý Nankai ghi sản xuất 2026 cho xe của đại lý. Chưa có model year | 545.000.000–553.000.000 | Model year | Chưa có |
| [Honda City](../data/vehicles/honda-city-rs-ban-nang-cap-vn-01.json) | Sedan | RS bản nâng cấp | Ra mắt tháng 10/2026. Chưa có model year | 569.000.000–577.000.000 | Model year | Chưa có |
| [Toyota Veloz Cross](../data/vehicles/toyota-veloz-cross-cvt-top-vn-01.json) | MPV | CVT Top | Chưa có model year | 660.000.000–668.000.000 | Model year | Chưa có |
| [Mitsubishi Xpander](../data/vehicles/mitsubishi-new-xpander-at-premium-my27-vn.json) | MPV | New Xpander AT Premium | MY27. Bảng hãng ghi năm sản xuất 2026 | 662.000.000 | Dung tích động cơ chính xác theo cm³ của MY27 | Chưa có |

Đã xác minh hãng, mẫu và phiên bản của **8/8** cấu hình, giá tham khảo của **7/8**, đời xe theo model year của **1/8**. Có **0/8** hồ sơ đã xác minh đồng thời đời xe, giá và toàn bộ thông số so sánh áp dụng. Mỗi JSON lưu cả giá trị đã xác minh lẫn lý do các mục còn thiếu. Bảng giá và tài liệu cũ được giữ làm căn cứ đối chiếu khi có giá hoặc cấu hình mới hơn.

### Quy ước JSON đề xuất

| Trường | Quy ước |
| --- | --- |
| `id`, `market`, `make`, `model`, `version`, `configuration` | ID trùng tên file, chữ thường ASCII, bất biến. `market` là `VN`. `configuration` ghi dấu hiệu để nhận diện cấu hình, ví dụ thế hệ, bản nâng cấp hoặc hệ dẫn động. Hậu tố `vn-01` là số thứ tự hồ sơ của cấu hình khi thiếu model year. Khi có thêm bằng chứng cho đúng hồ sơ, bổ sung vào cùng ID. Khi xác nhận một cấu hình hoặc đời khác, cấp ID mới. |
| `group`, `identitySourceIds` | Nhóm nội bộ `sedan`, `suv` hoặc `mpv`. Danh sách nguồn căn cứ cho hãng, mẫu, phiên bản và cấu hình tại Việt Nam. |
| `modelYear`, `productionYear` | Năm số nguyên kèm trạng thái và nguồn. `modelYear` chỉ có giá trị khi nguồn công bố đời xe. `productionYear` tùy chọn, có thể giới hạn theo lô hoặc đại lý. Ngày ra mắt, ngày in brochure và năm trong tiêu đề bảng giá được lưu trong phạm vi nguồn khi liên quan. |
| `price` | Giá niêm yết hoặc giá bán lẻ đề xuất tham khảo. `currency` là `VND`. Giá đơn có `min = max`. Khoảng giá theo màu có `min < max`, `rangeReason: "exterior_color"` và ghi chú màu hoặc phụ thu. Cả hai cận là số nguyên dương. Mục có xung đột hoặc chưa có bằng chứng để trống hai cận. Các giá quan sát được khi nguồn mâu thuẫn nằm trong `issues`. |
| `specifications` | Loại động cơ dùng mã `gasoline`, `diesel`, `electric` trong bộ hiện tại. Công suất `kW`, dung tích xi lanh `cm3`, dung lượng pin `kWh`, số chỗ `seat`, chiều dài cơ sở `mm`. Pin VF 8 ghi `basis: "usable"` vì hãng công bố dung lượng khả dụng. |
| Trạng thái từng giá trị | `verified` có giá trị và ít nhất một nguồn. `unknown` hiển thị “Chưa có dữ liệu”, `not_applicable` hiển thị “Không áp dụng”, `conflict` hiển thị “Chờ xác minh”. Ba trạng thái sau bỏ trường giá trị. Dung tích xi lanh của xe thuần điện và pin kéo của xe chỉ dùng động cơ đốt trong là ví dụ không áp dụng. |
| `sources`, `sourceIds`, `issues` | `sources` là bảng tra cứu nguồn trong từng file, gồm đơn vị công bố, URL, ngày kiểm tra theo ISO 8601 và phạm vi áp dụng đến phiên bản, kỳ hoặc khu vực. `sourceIds` trỏ tới khóa trong bảng. `issues` ghi trường bị ảnh hưởng, trạng thái xử lý, nguồn, ghi chú và giá trị quan sát khi cần. |
| `image` | `asset: null` để trống ảnh. `sourceIds` trỏ tới nơi hãng hoặc nhà phân phối công bố ảnh tham khảo. `rightsStatus: "unverified"` ghi nhận chưa có căn cứ tái sử dụng. Ảnh minh họa Mốc 1 tiếp tục thuộc prototype. |

Dùng công suất kW của hãng nếu có. Với nguồn ghi PS, dùng hệ số 0,73549875 kW/PS. Với nguồn ghi hp mà chưa định nghĩa chuẩn, dùng quy ước hp cơ học 0,745699872 kW/hp để tính xấp xỉ. Làm tròn một chữ số thập phân, lưu số và đơn vị gốc trong `original`, đánh dấu `approximate: true` để có thể cập nhật khi hãng cung cấp kW hoặc chuẩn hp. Dung tích 1.5L trong tên động cơ Xpander là mức danh nghĩa, nên trường cm³ vẫn chờ tài liệu đúng MY27.

### URL prototype cần xử lý khi tích hợp

| ID prototype | ID hồ sơ thật | Căn cứ đổi ID |
| --- | --- | --- |
| `mazda-3-premium-2025` | `mazda3-sedan-15l-premium-vn-01` | Xác minh được 1.5L Premium sedan. Thiếu bằng chứng cho đời 2025. |
| `mazda-cx5-signature-2025` | `mazda-cx5-20l-luxury-vn-01` | Đổi từ 2.5L Signature Exclusive AWD sang 2.0L Luxury có giá và thông số trong danh mục. |
| `kia-carnival-signature-2025` | `kia-new-carnival-22d-signature-7s-vn-01` | Bảng giá ghi năm sản xuất 2026. Thiếu bằng chứng đời 2025. |
| `vinfast-vf8-plus-2025` | `vinfast-vf8-the-he-moi-comfort-vn-01` | Đổi từ Plus sang Comfort Thế hệ mới. |

Cả URL `/xe/{id}` và tham số `a`, `b` của `/so-sanh` cần xử lý ID cũ. Bảng là đối chiếu lựa chọn mẫu cho MVP. Quyết định về các URL cũ cần giữ đúng ý nghĩa của cấu hình và thứ tự cặp so sánh.

### Kiểm tra và yêu cầu mốc tích hợp

Chạy `node data/validate-vehicles.mjs` từ gốc repo. Lệnh kiểm tra JSON đọc được, tên file khớp ID, ID duy nhất, cấu trúc trạng thái, đơn vị, khoảng giá nguyên VND và các tham chiếu nguồn. Ngày kiểm tra ghi thời điểm đối chiếu, còn điều kiện áp dụng nằm trong nguồn.

Đề xuất cho schema và API ở mốc sau

- Nhập lại theo ID bất biến, phân biệt đời mẫu, năm sản xuất và mô tả cấu hình. Bảng so sánh cần giữ được cặp URL theo thứ tự khi hồ sơ thiếu đời xe hoặc URL chứa ID prototype.
- Trả về giá đơn, khoảng theo màu, lý do phụ thu, trường chờ xác minh và phạm vi của nguồn. Giữ quan sát mâu thuẫn để có thể kiểm tra lại giá.
- Trả về giá trị số, đơn vị và trạng thái cho từng tiêu chí. Giữ số gốc và cờ xấp xỉ của công suất, cùng cơ sở đo dung lượng pin để hiển thị so sánh nhất quán.
- Cho phép ảnh rỗng và trả căn cứ quyền sử dụng khi có ảnh. Giữ URL, đơn vị công bố, ngày kiểm tra và phạm vi đến từng giá trị để trang chi tiết có thể hiển thị nguồn.
