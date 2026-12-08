# Design Principles — GOCheap (Brand 3.0 & BCT · BCA Compliance)

Bảy nguyên tắc thiết kế ràng buộc toàn bộ hai ứng dụng Khách hàng và Tài xế GOCheap trên Figma và mã nguồn sản phẩm.

### P1 · Thứ bậc màu Brand 3.0 & Tương phản WCAG AAA
- **Yields when:** Áp dụng màu thương hiệu, nút CTA hoặc thẻ chọn dịch vụ trên bất kỳ màn hình nào của `customer` và `driver`.
- **Test:** Dùng `token:color.primary` (`#F9A11B`) với chữ `token:color.primary-foreground` (`#000000`, `>= 10.1:1`) cho `component:Brand 3.0 / Button` (`Tone=Primary`) và `Lái xe hộ`; dùng `token:color.secondary` (`#47118D`) với chữ `token:color.secondary-foreground` (`#FFFFFF`) cho bề mặt tin cậy & `Xe hợp đồng`; dùng `token:color.service-airport` (`#9968D8`) cho `Xe sân bay` theo `pattern:service-selector-card`. Tuyệt đối không đặt chữ trắng trên nền vàng.

### P2 · Một họ chữ duy nhất Be Vietnam Pro & Tương phản chữ phụ
- **Yields when:** Hiển thị tiêu đề, nội dung biểu mẫu, nhãn trạng thái hoặc chú thích trên màn hình.
- **Test:** Mọi lớp chữ đều dùng `token:font.sans`, `token:font-family.body` và `token:font-family.display` (`Be Vietnam Pro`), chữ chính dùng `token:color.foreground` (`#1A1A1A`) và chữ phụ dùng `token:color.muted-foreground` (`#5E5E5E`, `6.5:1`), không dùng màu xám mờ `#7F7F7F` hay các họ chữ ngoài hệ thống.

### P3 · Tuân thủ BCA PDPL — Đồng ý chủ động & Che số điện thoại
- **Yields when:** Thu thập dữ liệu cá nhân, xác thực OTP, cài đặt tài khoản hoặc hiển thị thẻ tài xế/khách hàng.
- **Test:** Luôn dùng `component:Brand 3.0 / Consent Checkbox` (`Checked=False`) hoặc `component:Compliance/Consent Checkbox (Unchecked)` chưa tích sẵn kèm `component:Compliance/Sensitive Data Banner` (`token:color.info-surface` & `token:color.info`, nêu rõ dữ liệu GPS thô tự động xóa sau 90 ngày) và định dạng số điện thoại ẩn (`09xx xxx 141`) theo `pattern:compliance-consent-notice`.

### P4 · Minh bạch BCT — Pháp nhân, Xác minh tài xế & Hủy miễn phí
- **Yields when:** Hiển thị thông tin chuyến đi, hồ sơ tài xế, thanh toán hoặc biên lai hoàn thành.
- **Test:** Gắn `component:Compliance/Verified Driver Badge` (`token:color.success-surface`, `token:color.success`), dải thông tin pháp nhân `component:Compliance/Legal Entity Strip` và nhãn `Hủy chuyến (Miễn phí)` đúng với `pattern:compliance-consent-notice` và `pattern:booking-flow`, tuyệt đối không thu phí ẩn hay dùng từ ngữ bị cấm.

### P5 · Ba dịch vụ chính thức & Khung đặt trước 30–60 phút
- **Yields when:** Thiết kế màn hình Trang chủ, chọn dịch vụ, nhập điểm đón trả hoặc đặt lịch.
- **Test:** Chỉ cung cấp 3 dịch vụ chính thức (`Lái xe hộ`, `Xe sân bay`, `Xe hợp đồng`) thông qua `component:Dịch vụ`, `component:Loại dịch vụ`, `component:Service` và `component:Pick up location` kèm khung thời gian chuẩn `Đặt trước 30–60 phút` theo `pattern:service-selector-card` và `pattern:booking-flow`.

### P6 · Hệ lưới 4px, 4 bước bo góc & Vùng chạm tối thiểu 44pt
- **Yields when:** Sắp xếp bố cục Auto Layout, thanh điều hướng dưới hoặc danh sách tương tác.
- **Test:** Mọi khoảng cách bám bội số `4px` (`token:spacing.1`, `token:spacing.2`, `token:spacing.4`), bo góc thuộc đúng 4 bậc (`token:radius.sm`, `token:radius.button`, `token:radius.card`, `token:radius.pill`), thanh điều hướng dùng `component:Nav/Bottom Customer` hoặc `component:Nav/Bottom Driver` với vùng chạm `>= 44×44pt`.

### P7 · Vòng đời thanh toán & Điều phối tài xế đầy đủ trạng thái
- **Yields when:** Xây dựng luồng thanh toán đơn hàng, gói hội viên hoặc nhận chuyến của tài xế.
- **Test:** Thanh toán dùng `component:Method` và `component:Method logo` theo `pattern:payment-method-picker`; luồng tài xế dùng `component:Finding-Driver`, `component:Driver` và `component:Status` theo `pattern:driver-trip-lifecycle`, khai báo đủ các trạng thái `default`, `loading`, `error` và `success`.
