# Dữ liệu xe của Sảnh Ô tô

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

## Đề xuất cho mốc dữ liệu thật

Tám mẫu xe là mục tiêu dự kiến. Khi định nghĩa định dạng JSON, ưu tiên giá trị số và đơn vị riêng cho thông số cần so sánh, ngày kiểm tra theo ISO 8601 và nguồn đến từng nhóm thông tin.

## Cần xác minh

Kiểm tra đời xe, phiên bản hiện bán, nguồn giá và thông số của hãng, quyền sử dụng ảnh và nguồn cho từng hồ sơ trước khi chốt danh sách xe. Schema và dữ liệu thật sẽ được xây dựng ở các mốc sau.
