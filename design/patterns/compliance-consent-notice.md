# Thông báo tuân thủ & Đồng ý dữ liệu cá nhân (Compliance Consent Notice)

Mẫu hiển thị thông báo pháp lý BCT (`Luật TMĐT 122/2025`, `NĐ 248/2026`) và BCA PDPL (`Luật BVDLCN 91/2025`, `NĐ 356/2025`) tại các điểm thu thập dữ liệu, đăng nhập và xác nhận đặt chuyến.

## Thành phần bắt buộc
- **Ô đồng ý chủ động:** `component:Brand 3.0 / Consent Checkbox` (`Checked=False`, `State=Default`) hoặc `component:Compliance/Consent Checkbox (Unchecked)` — mặc định luôn ở trạng thái chưa chọn, tuyệt đối không tự động đánh dấu.
- **Biểu ngữ dữ liệu nhạy cảm:** `component:Compliance/Sensitive Data Banner` trên nền `token:color.info-surface` (`#DBEAFE`) với chữ nhấn `token:color.info` (`#1D4ED8`), nêu rõ dữ liệu GPS thô tự động xóa sau 90 ngày.
- **Huy hiệu xác minh tài xế:** `component:Compliance/Verified Driver Badge` dùng `token:color.success-surface` (`#DCFCE7`) và `token:color.success` (`#15803D`) hiển thị nhãn `Đã xác minh GPLX & Lý lịch tư pháp`.
- **Dải thông tin pháp nhân:** `component:Compliance/Legal Entity Strip` hiển thị `CÔNG TY CỔ PHẦN GOCHEAP · MSDN: 0110738576 · Hotline: 024 7300 0636 · Email: hotro@gocheap.vn · gocheap.vn`.

## Ràng buộc tương phản & ngôn ngữ
- Chữ phụ dùng `token:color.muted-foreground` (`#5E5E5E`, tỷ lệ `6.5:1`), không dùng `#7F7F7F`.
- Mọi nút gửi biểu mẫu (`component:Brand 3.0 / Button`) giữ trạng thái `State=Disabled` cho đến khi người dùng chủ động đánh dấu đồng ý.
- Khoảng cách giữa các khối tuân thủ dùng `token:spacing.2` (`8px`) và `token:spacing.4` (`16px`) trên nền `token:color.background`, bo góc `token:radius.card` (`12px`).
- Phông chữ thống nhất `token:font.sans` (`Be Vietnam Pro`), không dùng họ chữ ngoài hệ thống.
