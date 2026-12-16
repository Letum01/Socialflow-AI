# UAT TEST PLAN — SOCIALFLOW AI

## 1. Thông tin chung

| Mục | Chi tiết |
|-----|----------|
| Dự án | SocialFlow AI — Nền tảng tự động hóa marketing mạng xã hội |
| Phiên bản | 1.0.0 |
| Khách hàng | Cửa hàng giày dép thực tế (ví dụ: Shop Giày Dép Crocs) |
| Ngày thực hiện | 12/11/2026 |
| Người thực hiện | Đội phát triển + Khách hàng |
| Mục tiêu | Xác nhận hệ thống đáp ứng nhu cầu nghiệp vụ thực tế trước khi chính thức ra mắt |

## 2. Phạm vi kiểm thử

Dưới đây là các tính năng chính được kiểm thử trong UAT:

| Nhóm tính năng | Tính năng chi tiết | Trạng thái |
|----------------|-------------------|------------|
| Quản lý workspace | Tạo, sửa, xóa workspace; thêm thành viên | ✅ |
| Quản lý sản phẩm | CRUD danh mục, sản phẩm, biến thể, media | ✅ |
| Kết nối mạng xã hội | Kết nối Threads, Facebook, Instagram | ✅ |
| Quản lý bài viết | Tạo, sửa, duyệt, lên lịch, xóa bài viết | ✅ |
| Lịch đăng bài | Xem calendar, danh sách bài lên lịch | ✅ |
| AI Content Studio | Sinh caption, mô tả sản phẩm, quảng cáo | ✅ |
| Chiến dịch | Tạo chiến dịch, gán bài viết, theo dõi tiến độ | ✅ |
| Automation Engine | Tự động đăng bài theo lịch, retry thất bại | ✅ |
| Analytics | Xem số liệu tương tác, tổng hợp dashboard | ✅ |
| Thông báo | Xem, đánh dấu đã đọc, xóa thông báo | ✅ |

## 3. Các kịch bản kiểm thử (Test Scenarios)

### Kịch bản 1: Quản lý cửa hàng (Workspace)
| ID | Mô tả | Kết quả mong đợi |
|----|-------|-----------------|
| WS-01 | Tạo workspace mới cho cửa hàng giày dép | Workspace được tạo, chủ sở hữu là người tạo |
| WS-02 | Thêm nhân viên vào workspace với vai trò editor | Nhân viên có quyền tạo/sửa bài viết |
| WS-03 | Xóa thành viên khỏi workspace | Thành viên không thể truy cập workspace |

### Kịch bản 2: Quản lý sản phẩm (Product & Media)
| ID | Mô tả | Kết quả mong đợi |
|----|-------|-----------------|
| PD-01 | Tạo danh mục "Giày dép nam" | Danh mục hiển thị trong danh sách |
| PD-02 | Tạo sản phẩm "Giày Crocs Classic Clog" với SKU, giá, tồn kho | Sản phẩm hiển thị đúng thông tin |
| PD-03 | Upload ảnh sản phẩm lên Media Library | Ảnh được lưu và có URL truy cập |
| PD-04 | Chỉnh sửa giá bán sản phẩm | Giá mới được cập nhật |

### Kịch bản 3: Kết nối tài khoản mạng xã hội
| ID | Mô tả | Kết quả mong đợi |
|----|-------|-----------------|
| SA-01 | Kết nối tài khoản Threads với access token | Tài khoản xuất hiện trong danh sách, trạng thái "Kích hoạt" |
| SA-02 | Kết nối Facebook Page | Page hiển thị với tên đúng |
| SA-03 | Kết nối Instagram Business Account | Tài khoản IG hiển thị, yêu cầu ảnh bắt buộc khi đăng |
| SA-04 | Ngắt kết nối tài khoản | Tài khoản biến mất khỏi danh sách |

### Kịch bản 4: Quản lý bài viết (Post Management)
| ID | Mô tả | Kết quả mong đợi |
|----|-------|-----------------|
| PM-01 | Tạo bài viết mới, trạng thái "Bản nháp" | Bài được lưu, không đăng lên nền tảng |
| PM-02 | Gửi bài để duyệt (pending_approval) | Bài hiển thị trong danh sách chờ duyệt |
| PM-03 | Duyệt bài viết (approved) | Trạng thái bài chuyển sang "Đã duyệt" |
| PM-04 | Lên lịch đăng bài vào ngày mai | Bài được đăng tự động vào đúng giờ |
| PM-05 | Hủy lịch đăng bài | Bài quay lại trạng thái đã duyệt, không đăng |
| PM-06 | Đăng bài ngay (publish now) | Bài được đăng ngay lập tức lên nền tảng |

### Kịch bản 5: Lịch đăng bài (Calendar)
| ID | Mô tả | Kết quả mong đợi |
|----|-------|-----------------|
| CAL-01 | Xem calendar tháng hiện tại | Các ngày có bài lên lịch hiển thị badge |
| CAL-02 | Xem danh sách bài lên lịch | Hiển thị ngày giờ, tiêu đề, trạng thái, nền tảng |
| CAL-03 | Chuyển đổi tháng trên calendar | Calendar hiển thị tháng mới |

### Kịch bản 6: AI Content Studio
| ID | Mô tả | Kết quả mong đợi |
|----|-------|-----------------|
| AI-01 | Sinh caption cho bài quảng cáo giày dép | AI trả về nội dung caption hợp lệ |
| AI-02 | Sinh mô tả sản phẩm từ SKU | Mô tả chứa thông tin sản phẩm |
| AI-03 | Tạo batch nhiều caption cùng lúc | Tất cả caption được sinh thành công |
| AI-04 | Sử dụng prompt template có sẵn | Template được áp dụng đúng biến |

### Kịch bản 7: Chiến dịch (Campaign)
| ID | Mô tả | Kết quả mong đợi |
|----|-------|-----------------|
| CM-01 | Tạo chiến dịch "Giáng sinh 2026 - Giảm giá giày dép" | Chiến dịch được tạo, trạng thái "Bản nháp" |
| CM-02 | Thêm bài viết vào chiến dịch | Bài viết hiển thị trong danh sách chiến dịch |
| CM-03 | Kích hoạt chiến dịch | Trạng thái chuyển sang "Đang hoạt động" |
| CM-04 | Tạm dừng chiến dịch | Trạng thái chuyển sang "Tạm dừng" |

### Kịch bản 8: Automation Engine (Tự động đăng)
| ID | Mô tả | Kết quả mong đợi |
|----|-------|-----------------|
| AE-01 | Bài lên lịch được đăng tự động vào đúng giờ | Bài xuất hiện trên nền tảng, trạng thái "Đã đăng" |
| AE-02 | Nếu đăng thất bại, hệ thống retry tối đa 3 lần | Sau 3 lần thất bại, trạng thái "Thất bại" |
| AE-03 | Xem lịch sử đăng (publish attempts) | Hiển thị từng lần attempt với mã lỗi |

### Kịch bản 9: Analytics & Thông báo
| ID | Mô tả | Kết quả mong đợi |
|----|-------|-----------------|
| AN-01 | Xem dashboard tổng hợp (lượt xem, tương tác) | Số liệu hiển thị đúng |
| AN-02 | Xem chi tiết analytics từng bài đăng | Biểu đồ/số liệu tương thích, bình luận, chia sẻ |
| NT-01 | Nhận thông báo khi bài đăng thành công | Thông báo xuất hiện trong danh sách |
| NT-02 | Nhận thông báo khi bài đăng thất bại | Thông báo lỗi xuất hiện |
| NT-03 | Đánh dấu thông báo đã đọc | Thông báo chuyển trạng thái "Đã đọc" |

## 4. Tiêu chí thành công (Exit Criteria)

- Tất cả kịch bản quan trọng (Critical) phải pass
- Không có lỗi severity Cao (High) chưa xử lý
- Khách hàng ký biểu mẫu sign-off
- Hệ thống vận hành ổn định trong ít nhất 24 giờ liên tục

## 5. Lịch trình

| Giai đoạn | Thời gian | Người phụ trách |
|-----------|-----------|-----------------|
| Chuẩn bị dữ liệu test | 1 ngày | Đội phát triển |
| Thực hiện UAT | 3-5 ngày | Khách hàng + Đội phát triển |
| Xử lý lỗi phát hiện | 1-2 ngày | Đội phát triển |
| Kiểm thử lại (re-test) | 1 ngày | Đội phát triển |
| Ký accept | 1 ngày | Khách hàng |

## 6. Báo cáo lỗi

Mỗi lỗi được ghi nhận với:
- ID lỗi
- Mô tả
- Tìm ở kịch bản nào
- Mức độ nghiêm trọng (Cao/Trung bình/Thấp)
- Trạng thái (Mở/Đang xử lý/Đã đóng)
- Ghi chú

