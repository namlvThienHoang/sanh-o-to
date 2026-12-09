# Giao diện Sảnh Ô tô

## Đã chốt

Thiết kế desktop trước theo phong cách tạp chí ô tô nền sáng, trang trọng và hiện đại. Dùng ảnh xe làm điểm nhấn. Nghiệm thu khả năng đọc và thao tác trên mobile.

| Màn hình | Thứ tự nội dung |
| --- | --- |
| Trang chủ | Ô tìm kiếm và các nhóm Sedan, SUV/Crossover, MPV, Hatchback, Bán tải ở đầu trang. Ảnh xe đi cùng nội dung khám phá phía dưới. |
| Danh mục | Tìm kiếm, bộ lọc nhóm xe và trạng thái lựa chọn so sánh đi trước danh sách kết quả. |
| Chi tiết xe | Tên mẫu, phiên bản, đời xe và ảnh. Theo sau là giá tham khảo, thao tác chọn so sánh, thông số và nguồn. |
| So sánh | Tên và ảnh của hai xe ở đầu bảng. Mỗi hàng dùng cùng tiêu chí và đơn vị, hai giá trị đặt cạnh nhau. |

Giữ lựa chọn so sánh khi chuyển giữa danh mục và chi tiết. URL so sánh phải mở lại đúng cặp ngay cả khi người xem truy cập trực tiếp.

## Quyết định trong prototype Mốc 1

Trang chủ đặt ô tìm và ba liên kết nhóm cạnh ảnh bìa trên desktop, xếp trên ảnh ở mobile. Ảnh bìa chuyển thủ công và dẫn đến đúng hồ sơ. Tiêu đề dùng STIX Two Text có tập ký tự tiếng Việt, nhãn giao diện dùng sans-serif hệ thống. Nền ngà, chữ sẫm và điểm nhấn đỏ sẫm được dùng xuyên suốt. Phông được phục vụ local theo [giấy phép SIL Open Font License](../web/public/fonts/OFL.txt).

Danh mục và chi tiết cùng hiển thị thanh lựa chọn, tên xe và nút bỏ từng xe. Bảng so sánh dùng hai cột xe rộng bằng nhau, hàng giá ở đầu và đơn vị ngay cạnh giá trị. Ở 390 px, cả ba cột cùng hiện trong khung nhìn. Vùng bảng cuộn riêng khi bề rộng khả dụng dưới 330 px. [Ảnh và kết quả kiểm tra](PROJECT_STATUS.md#ảnh-nghiệm-thu).

## Giao diện tích hợp Mốc 5

Vùng ảnh giữ tỷ lệ của từng màn hình. Hồ sơ thiếu ảnh dùng tên mẫu bằng chữ serif nghiêng trên nền nhạt theo nhóm xe và nhãn “Chưa có ảnh”. Bìa cho phép chuyển qua tám hồ sơ. Trang chi tiết ghi tình trạng quyền ảnh, giá, năm sản xuất và nguồn áp dụng. Các số dẫn nguồn trong hồ sơ đưa tới tài liệu, phạm vi và ngày kiểm tra. Trong bảng so sánh, chọn giá trị có gạch chân để mở đúng trường trong hồ sơ.

Trang gợi ý đặt cấu hình cũ và liên kết đến cấu hình hiện hành trong từng ô A/B. Người dùng mở cặp bằng một lần xác nhận. Nếu hai vị trí dẫn tới cùng hồ sơ, nút xác nhận bị khóa và có đường về danh mục. [Ảnh nghiệm thu Mốc 5](PROJECT_STATUS.md#ảnh-nghiệm-thu-mốc-5).

## Danh mục 30 xe

Ảnh minh họa có nhãn “Ảnh minh họa AI” ở mọi màn hình. Khung ảnh giữ tỷ lệ theo màn hình và đặt toàn bộ ảnh trong vùng nhìn thấy. Danh mục ưu tiên WebP rộng 480 px ở màn hình desktop thông thường. Trang chi tiết dùng ảnh 1200 × 800 px. Thẻ có ảnh tải chậm khi chưa gần vùng nhìn thấy. Xe chưa có ảnh tiếp tục hiện trạng thái ảnh trống.

## Đề xuất

Khi bổ sung hồ sơ thật, thử lại bảng với tên mẫu và phiên bản dài hơn bộ mẫu hiện tại.

## Cần xác minh

Khả năng đọc và thao tác trên điện thoại cảm ứng thật. Kết quả trên khung nhìn mobile của Chrome đã ghi trong báo cáo Mốc 1.
