# Giao diện Sảnh Ô tô

## Đã chốt

Thiết kế desktop trước theo phong cách tạp chí ô tô nền sáng, trang trọng và hiện đại. Dùng ảnh xe làm điểm nhấn. Nghiệm thu khả năng đọc và thao tác trên mobile.

| Màn hình | Thứ tự nội dung |
| --- | --- |
| Trang chủ | Ô tìm kiếm và ba nhóm Sedan, SUV/Crossover, MPV ở đầu trang. Ảnh xe đi cùng nội dung khám phá phía dưới. |
| Danh mục | Tìm kiếm, bộ lọc nhóm xe và trạng thái lựa chọn so sánh đi trước danh sách kết quả. |
| Chi tiết xe | Tên mẫu, phiên bản, đời xe và ảnh. Theo sau là giá tham khảo, thao tác chọn so sánh, thông số và nguồn. |
| So sánh | Tên và ảnh của hai xe ở đầu bảng. Mỗi hàng dùng cùng tiêu chí và đơn vị, hai giá trị đặt cạnh nhau. |

Giữ lựa chọn so sánh khi chuyển giữa danh mục và chi tiết. URL so sánh phải mở lại đúng cặp ngay cả khi người xem truy cập trực tiếp.

## Quyết định trong prototype Mốc 1

Trang chủ đặt ô tìm và ba liên kết nhóm cạnh ảnh bìa trên desktop, xếp trên ảnh ở mobile. Ảnh bìa chuyển thủ công và dẫn đến đúng hồ sơ. Tiêu đề dùng STIX Two Text có tập ký tự tiếng Việt, nhãn giao diện dùng sans-serif hệ thống. Nền ngà, chữ sẫm và điểm nhấn đỏ sẫm được dùng xuyên suốt. Phông được phục vụ local theo [giấy phép SIL Open Font License](../web/public/fonts/OFL.txt).

Danh mục và chi tiết cùng hiển thị thanh lựa chọn, tên xe và nút bỏ từng xe. Bảng so sánh dùng hai cột xe rộng bằng nhau, hàng giá ở đầu và đơn vị ngay cạnh giá trị. Ở 390 px, cả ba cột cùng hiện trong khung nhìn. Vùng bảng cuộn riêng khi bề rộng khả dụng dưới 330 px. [Ảnh và kết quả kiểm tra](PROJECT_STATUS.md#ảnh-nghiệm-thu).

## Đề xuất

Khi bổ sung hồ sơ thật, thử lại bảng với tên mẫu và phiên bản dài hơn bộ mẫu hiện tại.

## Cần xác minh

Khả năng đọc và thao tác trên điện thoại cảm ứng thật. Kết quả trên khung nhìn mobile của Chrome đã ghi trong báo cáo Mốc 1.
