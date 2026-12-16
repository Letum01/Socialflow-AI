# BUSINESS SCENARIOS — CỬA HÀNG GIÀY DÉP THỰC TẾ

Dưới đây là các kịch bản nghiệp vụ thực tế mô phỏng quy trình hoạt động của cửa hàng giày dép sử dụng SocialFlow AI.

## 1. Hồ sơ cửa hàng demo

| Trường | Giá trị |
|--------|---------|
| Tên cửa hàng | Shop Giày Dép Crocs |
| Slug | shop-crocs |
| Ngành | Giày dép |
| Khách hàng mục tiêu | Thanh niên tuổi trẻ, yêu thích thời trang thoải mái |
| Giọng nói thương hiệu | Thân thiện, năng động, hiện đại |
| Tài khoản mạng sociales | Threads, Facebook Page, Instagram Business |

## 2. Kịch bản 1: Ra mắt sản phẩm mới (Launch Campaign)

### Mục tiêu
Quảng bá dòng giày dép Crocs mới季度 (mùa xuân-he).

### Quy trình
1. **Nhân viên marketing** đăng nhập SocialFlow AI
2. **Tạo workspace** "Shop Giày Dép Crocs"
3. **Kết nối tài khoản**: Threads, Facebook Page, Instagram Business
4. **Tạo sản phẩm**: "Giày Crocs Classic Clog - Màu đen", SKU: CROCS-001, giá 450.000đ
5. **Upload ảnh sản phẩm** lên Media Library (3 ảnh khác nhau)
6. **Sử dụng AI Content Studio** để sinh caption quảng cáo cho 3 nền tảng
7. **Tạo bài viết** với 3 post targets (Threads, Facebook, Instagram)
8. **Gửi duyệt** → Quản lý duyệt bài
9. **Lên lịch** đăng vào 10:00 sáng hôm nay
10. **Hệ thống tự động đăng** vào đúng giờ (Automation Engine)
11. **Theo dõi analytics**: lượt tương tác, không gian tiếp cận

### Kết quả mong đợi
- Bài viết xuất hiện trên cả 3 nền tảng
- Nhận được thông báo "Đăng thành công"
- Analytics thu thập được số liệu tương tác

## 3. Kịch bản 2: Chương trình khuyến mãi Giáng sinh

### Mục tiêu
Tăng doanh số vào dịp Giáng sinh với giảm giá 20%.

### Quy trình
1. **Tạo chiến dịch** "Giáng sinh 2026 - Giảm giá 20%"
2. **Tạo 5 bài viết** theo tuần (mỗi tuần 1 bài)
3. **Lên lịch** đăng vào các ngày Thứ Ba và Thứ Sáu
4. **Sử dụng AI** để sinh nội dung khác nhau cho mỗi bài
5. **Gắn bài viết vào chiến dịch**
6. **Theo dõi tiến độ** trong dashboard chiến dịch

### Kết quả mong đợi
- 5 bài viết được đăng đúng lịch
- Chiến dịch hiển thị trạng thái "Đang hoạt động"
- Theo dõi được tổng lượt tương tác của chiến dịch

## 4. Kịch bản 3: Quản lý nhiều nhân viên

### Mục tiêu
Cửa hàng có 3 nhân viên với vai trò khác nhau.

### Vai trò
- **Owner**: Nguyễn Văn A (quyền tối cao, xóa bài, xóa workspace)
- **Editor**: Trần Thị B (tạo, sửa, duyệt bài)
- **Viewer**: Lê Văn C (chỉ xem, không sửa)

### Quy trình kiểm thử
1. Owner tạo workspace, thêm Editor và Viewer
2. Editor tạo bài viết, gửi duyệt
3. Owner duyệt bài, lên lịch đăng
4. Viewer chỉ có thể xem, không thấy nút tạo/sửa/xóa

### Kết quả mong đợi
- Mỗi vai trò chỉ thấy tính năng được phép
- Viewer không thể tạo bài viết (nút tạo ẩn/bị khóa)
- Owner có quyền xóa bài viết của Editor

## 5. Kịch bản 4: Xử lý sự cố đăng bài

### Mục tiêu
Kiểm tra khả năng khôi phục khi lỗi đăng bài.

### Quy trình
1. Giả lập token hết hạn trên Threads
2. Tạo bài viết lên lịch đăng lên Threads
3. Hệ thống thử đăng → thất bại (token hết hạn)
4. Hệ thống retry tự động 3 lần
5. Sau 3 lần thất bại, gửi thông báo "Đăng thất bại"
6. Admin làm mới token (refresh credentials)
7. Admin nhấn "Đăng lại" cho bài viết thất bại

### Kết quả mong đợi
- Hệ thống không treo, retry đúng số lần
- Thông báo lỗi được gửi kịp thời
- Sau khi refresh token, bài viết có thể đăng lại thành công

## 6. Kịch bản 5: Phân tích hiệu quả

### Mục tiêu
Đánh giá hiệu quả marketing sau 1 tháng sử dụng.

### Quy trình
1. Vào dashboard Analytics
2. Xem tổng hợp: tổng lượt xem, tương tác, chia sẻ
3. Xem chi tiết từng bài đăng: như nào hoạt động tốt
4. Xuất báo cáo (nếu có) hoặc chụp màn hình
5. Quyết định chiến dịch nào tiếp tục, chiến dịch nào dừng

### Kết quả mong đợi
- Số liệu hiển thị chính xác, không bị sai lệch
- Có thể phân biệt hiệu quả giữa các nền tảng
- Được báo cáo định kỳ hàng tuần
