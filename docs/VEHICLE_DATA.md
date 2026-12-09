# Dữ liệu xe của Sảnh Ô tô

## Đã chốt

- Mỗi hồ sơ đại diện cho một hãng, mẫu, phiên bản và đời xe cụ thể tại Việt Nam. MVP hiển thị một phiên bản đại diện mỗi mẫu.
- Cấp định danh bất biến cho từng hồ sơ. Dùng định danh đó để tra cứu khi mở URL chi tiết và URL so sánh. Thêm đời mới bằng một hồ sơ mới để đường dẫn cũ vẫn mở đúng hồ sơ cũ.
- Lưu nguồn dữ liệu chính tại `data/vehicles/` dưới dạng JSON, mỗi hồ sơ một file. Nhập vào PostgreSQL để phục vụ truy vấn qua API. Đối chiếu bằng định danh khi nhập lại để cập nhật đúng hồ sơ và tránh sinh bản sao.
- Dùng giá niêm yết tham khảo do hãng công bố tại Việt Nam. Lưu giá bằng VND, kèm URL nguồn và ngày kiểm tra. Nếu giá phụ thuộc màu, lưu và hiển thị khoảng giá cùng lý do.
- Lưu nguồn ảnh và thông số gắn với hồ sơ phù hợp. Chuẩn hóa đơn vị theo tiêu chí trước khi so sánh.
- “Chưa có dữ liệu” dùng khi chưa tìm được giá trị đáng tin cậy. “Không áp dụng” dùng khi hồ sơ không có tiêu chí đó về bản chất. Hai trạng thái cần được biểu diễn riêng.

## Đề xuất

Tám mẫu xe là mục tiêu dự kiến. Khi định nghĩa định dạng JSON, ưu tiên giá trị số và đơn vị riêng cho thông số cần so sánh, ngày kiểm tra theo ISO 8601 và nguồn đến từng nhóm thông tin.

## Cần xác minh

Kiểm tra đời xe, phiên bản hiện bán, nguồn giá và thông số của hãng, quyền sử dụng ảnh và nguồn cho từng hồ sơ trước khi chốt danh sách xe. Schema và dữ liệu thật sẽ được xây dựng ở các mốc sau.
