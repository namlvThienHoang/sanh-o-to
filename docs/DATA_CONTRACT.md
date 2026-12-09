# Hợp đồng dữ liệu Sảnh Ô tô

Mốc 3 thiết kế hợp đồng cho thị trường Việt Nam dựa trên commit Mốc 2 `3ba1fe6`. Phạm vi gồm danh mục, chi tiết, so sánh và nhập lại dữ liệu từ [tám JSON nguồn](../data/vehicles/). Tên tuyến API dưới đây là đề xuất cho lần triển khai đầu tiên. [Luồng sản phẩm](PRODUCT.md) · [Kiến trúc](ARCHITECTURE.md) · [Quy ước JSON nguồn](VEHICLE_DATA.md#quy-ước-json-đề-xuất) · [Kiểu frontend prototype](../web/lib/vehicles.ts).

## Kiểu và nguồn dữ liệu

Các trường trong bảng là bắt buộc trong đối tượng tương ứng, trừ nơi ghi rõ **tùy chọn** hoặc điều kiện theo trạng thái. `null` chỉ dùng cho trường cho phép rỗng. Trường được ghi “bỏ” phải vắng mặt trong JSON. Mọi số được truyền dưới dạng số JSON. Frontend định dạng tiền, số và nhãn theo tiếng Việt.

| Kiểu hoặc trường | Dữ liệu và ràng buộc |
| --- | --- |
| `VehicleId` | Chuỗi ASCII chữ thường, khớp `^[a-z0-9]+(?:-[a-z0-9]+)*$`. Duy nhất và bất biến. Tra theo ID chính xác sau khi giải mã URL. |
| `market`, `make`, `model`, `version` | `market` là `VN`. Ba tên còn lại là chuỗi có nội dung, giữ chính tả và dấu của dữ liệu nguồn. |
| `group` | `sedan`, `suv`, `mpv`, `hatchback`, `pickup`. Nhãn UI tương ứng là Sedan, SUV/Crossover, MPV, Hatchback, Bán tải. Dùng phân nhóm của Sảnh Ô tô. |
| `configuration` | Chuỗi mô tả cấu hình đã đối chiếu, ví dụ thế hệ, hệ dẫn động hoặc bản nâng cấp. Có trong chi tiết để làm rõ các phiên bản cùng tên. |
| `sources` | Đối tượng tra cứu theo ID nguồn, phạm vi từng hồ sơ. Mỗi nguồn có `publisher: string`, `url: string` (HTTPS), `checkedOn: string` (ngày ISO `YYYY-MM-DD`), `scope: string` (cấu hình, kỳ, khu vực, đại lý hoặc lô xe theo nguồn). Ngày kiểm tra và kỳ áp dụng là hai thông tin riêng. |
| `sourceIds`, `identitySourceIds` | Mảng ID nguồn. Mọi ID phải có trong `sources` của cùng hồ sơ trả về. Giá trị `verified`, `conflict` và `not_applicable` cần ít nhất một nguồn. `unknown` giữ các nguồn đã xem nếu có, có thể dùng `[]` khi chưa có nguồn. `identitySourceIds` luôn có ít nhất một nguồn cho hãng, mẫu, phiên bản và cấu hình. |
| `issues` | Mảng, có thể rỗng. Mỗi mục có `field: string` (tên trường hoặc đường dẫn như `specifications.displacement`), `status: "pending" \| "resolved"`, `note: string`, `sourceIds: string[]` có ít nhất một nguồn. `observedValues` tùy chọn gồm các mục `{value: number, unit: string, sourceIds: string[]}`, mỗi mục có ít nhất một nguồn. Dùng để lưu bằng chứng và quyết định đối chiếu. |

### Trạng thái và thông số

Một giá trị có nguồn dùng đối tượng `{status, sourceIds, value?, note?}`. `note` là chuỗi tùy chọn. Giá dùng thiết kế riêng ở mục tiếp theo và áp dụng cùng ý nghĩa trạng thái.

| `status` | Quy tắc | Hiển thị |
| --- | --- | --- |
| `verified` | Bắt buộc có `value` đúng kiểu, hoặc có hai cận với giá. | Giá trị và đơn vị nếu có |
| `unknown` | Bỏ `value`. Chưa có số liệu hoặc bằng chứng đủ tin cậy. | Chưa có dữ liệu |
| `not_applicable` | Bỏ `value`. Tiêu chí nằm ngoài cấu hình về bản chất. | Không áp dụng |
| `conflict` | Bỏ `value`. Có bằng chứng mâu thuẫn chưa phân giải. Giữ các quan sát cạnh tranh trong `issues` với mục `pending` đúng trường. | Chờ xác minh |

| Trường trong `specifications` | Kiểu `value` khi `verified` | Đơn vị | Quy tắc bổ sung |
| --- | --- | --- | --- |
| `powertrain` | `gasoline \| diesel \| electric` | Bỏ `unit` | Mã động cơ của bộ Mốc 2. Nhãn lần lượt là Xăng, Diesel, Điện. |
| `power` | Số dương | `kW` | Nếu quy đổi, giữ `original: {value: number, unit: "hp" \| "PS"}` và `approximate: true`. Hai trường này đi cùng nhau và chỉ xuất hiện khi có giá trị. |
| `displacement` | Số nguyên dương | `cm3` | `not_applicable` cho xe thuần điện. Hiển thị cm³. |
| `battery` | Số dương | `kWh` | `not_applicable` cho xe dùng động cơ đốt trong và thiếu pin kéo theo cấu hình. `basis` tùy chọn khi `verified`, dùng `usable` hoặc `gross` nếu nguồn công bố. Ghi nhãn cơ sở đo và tránh tính chênh lệch giữa giá trị khác cơ sở. |
| `seats` | Số nguyên dương | `seat` | Hiển thị “chỗ”. |
| `wheelbase` | Số nguyên dương | `mm` | Chiều dài cơ sở. |

Cả sáu đối tượng thông số phải có mặt. Các trường đo có `unit` khi `verified`, `unknown` hoặc `conflict`. Bỏ `unit` khi `not_applicable`. Khi đối chiếu công suất đã quy đổi, giữ độ chính xác nguồn Mốc 2 và hiển thị dấu xấp xỉ. [Quy tắc quy đổi](VEHICLE_DATA.md#quy-ước-json-đề-xuất).

### Giá, đời xe và ảnh

| Trường | Hợp đồng |
| --- | --- |
| `price` | Đối tượng bắt buộc gồm `status`, `currency: "VND"`, `sourceIds` và `note` tùy chọn. Trạng thái cho phép là `verified`, `unknown`, `conflict`. Giá là giá niêm yết hoặc bán lẻ đề xuất tham khảo của cấu hình tại Việt Nam. |
| Giá đơn | `status: "verified"`, `min = max` với hai cận là số nguyên VND dương trong miền số nguyên an toàn JSON (tối đa 2⁵³−1). Bỏ `rangeReason`. Hiển thị một giá trị. |
| Khoảng giá theo màu | `status: "verified"`, `min < max`, cùng phiên bản và phạm vi giá. Bắt buộc `rangeReason: "exterior_color"` và `note` giải thích màu/phụ thu. Hiển thị hai cận và lý do. |
| Giá xung đột hoặc chưa có | Bỏ `min`, `max`, `rangeReason`. Với `conflict`, giữ ghi chú và nguồn, cùng các giá quan sát nguyên VND trong `issues` của chi tiết. Giá quan sát chỉ phục vụ đối chiếu nguồn. |
| `modelYear` | Đối tượng luôn có mặt. Giá trị là năm nguyên dương do nguồn xác nhận rõ cho đúng cấu hình. Trả `unknown` khi thiếu căn cứ và `conflict` khi có nguồn mâu thuẫn. Ngày ra mắt, in brochure hoặc sản xuất chỉ bổ sung bối cảnh. |
| `productionYear` | Trong chi tiết, trường luôn có mặt với đối tượng năm có trạng thái hoặc `null` khi JSON nguồn bỏ trường. Với `verified`, năm là số nguyên dương và các nguồn phải nêu phạm vi. Giữ `note` nếu hồ sơ có ghi giới hạn phạm vi. UI có thể ghi “Sản xuất 2026 theo bảng giá Kia” hoặc “Sản xuất 2026 theo Toyota Nankai Hải Phòng” ở mục riêng. |
| `image` | `null` hoặc `{url: string, alt: string}`. URL là đường dẫn HTTPS hoặc đường dẫn gốc do site phục vụ. Chuỗi alt nêu ảnh đúng cấu hình. Chỉ xuất đối tượng có URL ảnh khi tài sản và căn cứ quyền sử dụng đã xác minh. Với `null`, giao diện dùng trạng thái ảnh trống và tránh request ảnh. |
| `imageEvidence` | Chỉ dùng trong chi tiết. Đối tượng bắt buộc gồm `rightsStatus: "verified" \| "unverified"`, `sourceIds: string[]` và `note: string`. Với `verified`, cần nguồn về quyền sử dụng cùng phạm vi. Với `unverified`, giữ nguồn đã xem và có thể dùng mảng rỗng. URL nguồn ảnh tham khảo nằm trong `sources`. |

## Dữ liệu trả theo màn hình

| Kết quả | Dữ liệu bắt buộc |
| --- | --- |
| Tóm tắt hồ sơ (`VehicleSummary`) | `id`, `market`, `make`, `model`, `version`, `group`, `modelYear`, `price`, `image`, `sources` gồm các nguồn được tham chiếu trong tóm tắt. Frontend dựng tên hiển thị và URL chi tiết từ các trường này. |
| Danh mục (`GET /api/vehicles?q=...&nhom=...`) | `{items: VehicleSummary[], total: integer}`. `total` là số kết quả sau lọc, bằng độ dài `items` trong MVP. Danh mục có thể trả `items: []` và `total: 0`. |
| Hồ sơ chi tiết (`GET /api/vehicles/{id}`) | Kết quả `{status: "found", vehicle: VehicleDetail}`. `VehicleDetail` có tất cả trường tóm tắt, thêm `configuration`, `identitySourceIds`, `productionYear`, `specifications`, `imageEvidence`, `issues` và bảng `sources` đầy đủ. Kết quả cho ID cũ hoặc không có hồ sơ theo mục URL phía dưới. |
| So sánh (`GET /api/vehicle-comparisons?a=...&b=...`) | `{status, a, b}` với hai ô theo ID yêu cầu. Nếu `ready`, mỗi ô có một tóm tắt hồ sơ cộng `specifications` và các nguồn được tham chiếu. Kết quả cho ID cũ hoặc không có hồ sơ theo mục URL phía dưới. |

Thứ tự hàng so sánh là `price`, `group`, `modelYear`, `seats`, `powertrain`, `power`, `displacement`, `battery`, `wheelbase`. Mỗi hàng dùng chung tiêu chí và đơn vị. Giá và thông số của từng ô dùng cùng quy tắc như trang chi tiết. `productionYear` nằm ở chi tiết, còn hàng Đời xe dùng `modelYear`. [Các hàng đang dùng trong prototype](../web/lib/vehicles.ts).

### Tìm kiếm và lọc danh mục

- Giữ URL công khai `/danh-muc?q=...&nhom=...` và chuyển cùng tham số sang API. `q` tùy chọn, cắt khoảng trắng đầu/cuối. So khớp chuỗi con với tên hãng, tên mẫu hoặc tên hiển thị ghép hãng và mẫu. Chuẩn hóa chữ thường, bỏ dấu tiếng Việt, đổi đ thành d, bỏ khoảng trắng và dấu gạch nối `-` ở cả hai phía. Ví dụ `MAZDA` tìm Mazda3 và CX-5, `cx 5` tìm CX-5, `vinfast vf8` tìm VF 8. Từ khóa rỗng sau chuẩn hóa áp dụng như không nhập từ khóa.
- `nhom` tùy chọn, nhận đúng một mã nhóm hợp lệ. Khi cùng có từ khóa và nhóm, kết quả phải thỏa cả hai. Chuyển nhóm giữ từ khóa và gửi tìm kiếm giữ nhóm. Bám hành vi prototype đối với tham số danh mục bị lặp hoặc `nhom` ngoài tập hợp, áp dụng bộ lọc còn hợp lệ và bỏ tham số lỗi.
- Sắp theo hãng, mẫu, phiên bản đã chuẩn hóa theo cùng quy tắc, rồi theo ID để kết quả có thứ tự ổn định. Giá xung đột, đời chưa biết và ảnh trống vẫn xuất hiện nếu hồ sơ khớp điều kiện.

## URL và xác nhận thay thế

| ID prototype | Lý do trả trạng thái ID cũ | ID hồ sơ có thể mở |
| --- | --- | --- |
| `mazda-3-premium-2025` | `model_year_unverified` · đã có 1.5L Premium sedan, đời 2025 chưa xác minh | `mazda3-sedan-15l-premium-vn-01` |
| `mazda-cx5-signature-2025` | `configuration_changed` · 2.5L Signature Exclusive AWD sang 2.0L Luxury | `mazda-cx5-20l-luxury-vn-01` |
| `kia-carnival-signature-2025` | `model_year_unverified` · 2.2D Signature 7S đã xác minh, bảng giá ghi năm sản xuất 2026 và đời 2025 chưa xác minh | `kia-new-carnival-22d-signature-7s-vn-01` |
| `vinfast-vf8-plus-2025` | `configuration_changed` · Plus sang Thế hệ mới Comfort | `vinfast-vf8-the-he-moi-comfort-vn-01` |

**Chi tiết.** Với `/xe/{id}` có ID thật, API trả HTTP 200 và `found`. Với ID prototype, API trả HTTP 200 và `{status: "legacy", requestedId: VehicleId, reason, replacement: VehicleSummary | null}`. `reason` là một trong hai mã ở bảng. Giao diện giữ URL đang mở, giải thích đời hoặc cấu hình của ID cũ, rồi đặt liên kết rõ tên phiên bản tới `/xe/{replacement.id}`. Nếu hồ sơ thay thế thiếu, trả `replacement: null` và hiện đường về danh mục. ID ngoài danh sách và ngoài bộ hồ sơ trả HTTP 404 với `{status: "not_found", requestedId: string}`.

**So sánh.** Tham số `a` và `b` phải xuất hiện đúng một lần, chứa ID đúng cú pháp và khác nhau. Lỗi truy vấn trả HTTP 400 với `{status: "invalid_pair", reason}`. Dùng `missing_parameter` khi thiếu tham số, `repeated_parameter` khi lặp, `invalid_id` khi rỗng hoặc sai cú pháp, `duplicate_id` khi hai ID trùng nhau. Trang công khai hiển thị lý do và lối về danh mục. Với cặp hợp lệ về cú pháp, API trả HTTP 200, mỗi ô giữ `requestedId` và dùng đúng một dạng sau.

| Trạng thái ô | Dữ liệu của ô |
| --- | --- |
| `found` | `{status, requestedId, vehicle}`. `vehicle` là tóm tắt kèm thông số so sánh và các nguồn tương ứng. |
| `legacy` | `{status, requestedId, reason, replacement}`, cùng ý nghĩa như chi tiết. |
| `not_found` | `{status, requestedId}`. |

- `ready` khi cả hai ô là `found`. Dựng bảng theo thứ tự `a` rồi `b`, giữ nguyên khi tải lại, mở trực tiếp hoặc đảo hai tham số. Cặp trên URL quyết định kết quả, kể cả khi phiên đang lưu cặp khác.
- `needs_confirmation` khi có ít nhất một ô `legacy` và mọi ô đều có hồ sơ hiện hành hoặc gợi ý thay thế khả dụng. Hiện lý do và liên kết chi tiết trong đúng ô, giữ ô có ID thật ở nguyên vị trí. Người dùng xác nhận toàn bộ cặp được đề xuất bằng thao tác “Mở cặp thay thế”. Sau xác nhận mới điều hướng tới URL chứa hai ID thật theo đúng thứ tự và ghi cặp vào trạng thái lựa chọn. Khi người dùng xem gợi ý hoặc hủy, giữ cặp đang lưu. Nếu hai ứng viên trùng ID, khóa thao tác xác nhận và hướng dẫn chọn một xe khác.
- `unavailable` khi có ô `not_found` hoặc có ID cũ thiếu hồ sơ thay thế. Giữ hai ô để hiển thị lý do tại vị trí lỗi, hiện hồ sơ hoặc liên kết còn dùng được và hướng dẫn quay về danh mục để chọn lại.

Ví dụ `/so-sanh?a=toyota-vios-15g-cvt-vn-01&b=vinfast-vf8-plus-2025` giữ Vios ở A. B báo Plus đời 2025 là mục prototype và gợi ý VF 8 Comfort Thế hệ mới. Sau xác nhận, URL mới có `a=toyota-vios-15g-cvt-vn-01&b=vinfast-vf8-the-he-moi-comfort-vn-01`. Khi cả hai ID là prototype, hiển thị đồng thời hai gợi ý theo A/B và dùng một lần xác nhận cặp.

## Đối chiếu đủ tám hồ sơ Mốc 2

Mỗi hàng đối chiếu đủ trường danh mục, chi tiết và sáu thông số có cấu trúc cho so sánh. Cả tám hồ sơ ánh xạ được sang hợp đồng, giữ trạng thái hiện có và `image: null`. Ảnh rỗng vẫn giữ nguồn đã xem trong `imageEvidence`.

| Hồ sơ nguồn | Giá API (VND) | Đời xe / năm sản xuất | Trường hợp đối chiếu |
| --- | --- | --- | --- |
| [Mazda3 1.5L Premium](../data/vehicles/mazda3-sedan-15l-premium-vn-01.json) | `719000000 = 719000000` | `unknown` / `null` | Sedan. 82 kW xấp xỉ từ 110 hp. |
| [Mazda CX-5 2.0L Luxury](../data/vehicles/mazda-cx5-20l-luxury-vn-01.json) | `789000000 = 789000000` | `unknown` / `null` | SUV/Crossover. 114,8 kW xấp xỉ từ 154 hp. |
| [Kia New Carnival 2.2D Signature 7S](../data/vehicles/kia-new-carnival-22d-signature-7s-vn-01.json) | `conflict`, bỏ hai cận | `unknown` / 2026 theo bảng Kia | MPV. Hai quan sát 1569000000 (`listing`, `thaco`) và 1409000000 (`booking`) trong `issues`. Ảnh rỗng, quyền sử dụng `unverified`. |
| [VF 8 Thế hệ mới Comfort](../data/vehicles/vinfast-vf8-the-he-moi-comfort-vn-01.json) | `899000000–911000000`, `exterior_color` | `unknown` / `null` | SUV/Crossover. Màu Đen Jet Black + nóc bạc phụ thu 12000000. Pin 60,13 kWh `usable`, dung tích động cơ `not_applicable`. Ảnh rỗng. |
| [Toyota Vios 1.5G-CVT](../data/vehicles/toyota-vios-15g-cvt-vn-01.json) | `545000000–553000000`, `exterior_color` | `unknown` / 2026 theo Toyota Nankai Hải Phòng | Sedan. Giữ phạm vi năm sản xuất từ `dealer`. |
| [Honda City RS bản nâng cấp](../data/vehicles/honda-city-rs-ban-nang-cap-vn-01.json) | `569000000–577000000`, `exterior_color` | `unknown` / `null` | Sedan. Giữ dấu hiệu nhận diện bản RS dài 4.594 mm trong cấu hình. |
| [Toyota Veloz Cross CVT Top](../data/vehicles/toyota-veloz-cross-cvt-top-vn-01.json) | `660000000–668000000`, `exterior_color` | `unknown` / `null` | MPV. Các nguồn giá và brochure áp dụng đúng CVT Top. |
| [New Xpander AT Premium MY27](../data/vehicles/mitsubishi-new-xpander-at-premium-my27-vn.json) | `662000000 = 662000000` | 2027 / 2026 theo bảng Mitsubishi | MPV. 77,2 kW xấp xỉ từ 105 PS. Dung tích động cơ `unknown` với `unit: "cm3"`. Pin `not_applicable`. Ảnh rỗng. |

## Nhập lại theo ID bất biến

1. Kiểm tra toàn bộ bộ JSON trước khi ghi. Đối chiếu tên tệp với ID, phát hiện ID trùng, kiểm tra kiểu, đơn vị, trạng thái, khoảng giá, phạm vi và tham chiếu nguồn. Nếu dữ liệu sai hoặc ID bị dùng cho hai cấu hình, từ chối cả lần nhập và chỉ ra hồ sơ, trường cần sửa.
2. Nhập mới hoặc cập nhật bản ghi theo `id` trong một giao dịch. Mỗi JSON hợp lệ là bản mô tả đầy đủ của ID đó. Đồng bộ thông số, nguồn, quan sát và quyền ảnh theo tệp. Ví dụ tệp bỏ `productionYear` thì chi tiết trả `null`. Khóa nguồn có phạm vi trong từng hồ sơ, nên khóa `priceList` ở hai xe có thể trỏ tới hai tài liệu riêng. Nếu lần nhập thất bại, dữ liệu trước lần nhập vẫn đọc được đầy đủ. Hồ sơ vắng khỏi một lô nhập vẫn giữ nguyên.
3. Giữ ID khi bổ sung bằng chứng cho cấu hình đã lưu, kể cả khi xác minh được đời xe từng để `unknown`, xác nhận dung tích Xpander từ tài liệu đúng MY27, gỡ xung đột giá Carnival, cập nhật giá có kỳ áp dụng mới hoặc bổ sung ảnh đủ quyền. Khi tài liệu mới chưa chứng minh liên hệ với đúng cấu hình, giữ trường đó chờ xác minh.
4. Cấp ID mới khi một đời xe khác, cấu hình động cơ/hệ dẫn động khác, phiên bản khác hoặc thị trường khác thực sự đại diện cho hồ sơ mới. Ví dụ MY26 và MY27 của Xpander có ID riêng. Sửa chính tả hoặc hiệu chỉnh dữ liệu có nguồn cho cùng cấu hình giữ ID. Khi đổi phiên bản đại diện trong danh mục sau này, URL của hồ sơ thật đã phát hành vẫn trỏ tới hồ sơ cũ.
5. Nhập cùng tám JSON hai lần trên kho trống phải cho kết quả lần đầu tạo 8 hồ sơ và lần hai có 0 hồ sơ mới, 0 thay đổi nghiệp vụ. Số hồ sơ vẫn là 8. Mỗi nguồn, thông số, mục đối chiếu và liên kết chỉ xuất hiện theo dữ liệu nguồn, giá và trạng thái trả ra giữ nguyên. Nhật ký kỹ thuật có thể ghi thêm lượt chạy.

## Tiêu chí nghiệm thu khi triển khai

| Kiểm tra | Kết quả cần đạt |
| --- | --- |
| Dữ liệu nguồn và nhập lại | Chạy `node data/validate-vehicles.mjs`. Nhập tám hồ sơ hai lần và đối chiếu theo ID, số lượng, nội dung, nguồn và liên kết. Thử lô sai tham chiếu nguồn, trùng ID hoặc cận giá đảo thứ tự và xác nhận không ghi dở dang. |
| Danh mục | Trả đủ 8 hồ sơ khi bỏ lọc, phân nhóm 3 Sedan, 2 SUV/Crossover, 3 MPV. Kiểm tra `MAZDA`, `cx 5`, `vinfast vf8`, kết hợp `q=mazda&nhom=suv`, từ khóa vô nghiệm và thứ tự lặp lại ổn định. |
| Chi tiết và nguồn | Mở đủ tám ID. Hiện đúng giá đơn, giá theo màu và Carnival chờ xác minh. Hiện MY27 và năm sản xuất 2026 riêng trên Xpander, giữ phạm vi Nankai trên Vios, và giải được mọi `sourceIds` ngay trong phản hồi. Với `image: null`, giao diện không phát sinh request tới ảnh xe. |
| So sánh hồ sơ thật | Mở cặp Xpander–VF 8, đảo A/B, tải lại và mở trong phiên mới. Giữ đúng thứ tự và phân biệt dung tích `unknown` của Xpander với `not_applicable` của VF 8. Hiện đơn vị, công suất xấp xỉ và pin khả dụng đúng nguồn ở hai phía. |
| URL prototype và đầu vào lỗi | Thử đủ bốn URL chi tiết cũ, một ID cũ ở mỗi vị trí A/B, hai ID cũ, một ID không tồn tại, hai ID trùng, thiếu hoặc lặp tham số. Kiểm tra lời giải thích, liên kết thay thế, thứ tự ô và cặp đang lưu trước xác nhận. Sau xác nhận, URL mới chứa hai ID thật theo vị trí cũ. |
| Bổ sung bằng chứng và thêm đời | Hoàn thiện một trường chưa có dữ liệu trên đúng cấu hình và xác nhận ID/URL giữ nguyên. Thêm một đời khác với ID mới, kiểm tra URL của đời đã phát hành vẫn mở đúng hồ sơ. |

## Còn bỏ ngỏ

- Đời xe của bảy cấu hình, giá Carnival, dung tích cm³ Xpander MY27 và quyền ảnh của cả tám cấu hình tiếp tục chờ bằng chứng. Quãng đường NEDC của VF 8 chỉ cần phân giải khi đưa tiêu chí này vào sản phẩm.
- Chốt tên tuyến API, thiết kế lưu trữ PostgreSQL, cơ chế giữ phiên bản bộ nguồn và cách chọn phiên bản đại diện khi có nhiều đời thật của cùng mẫu ở mốc triển khai. Giữ các ràng buộc về định danh, trạng thái và hành vi URL khi chốt các chi tiết đó.

## Mở rộng cho bộ 30 hồ sơ

`powertrain` hỗ trợ thêm `hybrid`. Các trường tùy chọn của `specifications` dùng cùng đối tượng trạng thái và nguồn. `torque` dùng Nm. `range` dùng km cùng `cycle` khi biết chuẩn đo. `transmission`, `drivetrain` và `dimensions` dùng chuỗi hiển thị, với kích thước theo thứ tự dài × rộng × cao. Các trường vắng được giao diện hiển thị theo trạng thái phù hợp.

Ảnh tạo bằng AI có `asset.kind: "ai"`, `width` và `height` bắt buộc, `thumbnail` tùy chọn. WebP nằm ở `/images/vehicles/{id}.webp`, ảnh nhỏ ở `/images/vehicles/{id}-480.webp`. Nguồn tham chiếu trong `image.sourceIds` nếu có dùng để tra ngoại thất, còn `image.note` ghi công cụ tạo ảnh. API vẫn nhận và trả các asset chỉ có `url` và `alt`.
