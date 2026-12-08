# Vòng đời nhận & thực hiện chuyến của Tài xế (Driver Trip Lifecycle)

Mẫu điều phối dành riêng cho ứng dụng Tài xế (`Home/Tài xế`, `Nhận chuyến`, quản lý xe và cài đặt trực tuyến).

## Thành phần & Kiến trúc màn hình
- **Thanh điều hướng tài xế:** `component:System/StatusBar iOS`, `component:Nav/App Header`, `component:Nav/Bottom Driver`.
- **Trạng thái sẵn sàng & cài đặt:** `component:Switch` (`On`, `Off`) bật/tắt nhận chuyến, `component:Text Fields`, `component:Action`, `component:Button`.
- **Phiếu nhận chuyến & bản đồ:** `component:Driver` (`Mpa`, `Icon`, `Xe HĐ`), `component:Finding-Driver` (`LXH`, `Xe HĐ`, `distance`, `Fee`, `Vehicle`), `component:Status` (`Done`, `Cancel`).
- **Xác nhận hành động:** `component:Brand 3.0 / Button` (`Tone=Primary` cho nhận chuyến, `Tone=Secondary` `token:color.secondary` `#47118D` cho thao tác phụ tin cậy).

## Quy tắc vận hành & tuân thủ
- Thông tin khách hàng trên thẻ chuyến chỉ hiển thị số điện thoại đã che (`09xx xxx 141`) theo BCA PDPL.
- Màn hình `Nhận chuyến` xử lý đầy đủ trạng thái `loading` (đang xác nhận), `error` (chuyến đã có tài xế khác) và `success` (chuyển sang đang chạy).
- Phản hồi trạng thái dùng `token:color.success-surface` / `token:color.success` cho nhận chuyến thành công và `token:color.destructive-surface` / `token:color.destructive` khi mất kết nối hoặc chuyến đã bị nhận.
- Mọi vùng chạm tương tác đạt tối thiểu `44×44pt` (`token:spacing.1` lưới `4px`, bo góc `token:radius.button` `8px`, typography `token:font.sans` `Be Vietnam Pro`).
