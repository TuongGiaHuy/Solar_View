# Thư viện mô hình 3D

## Đưa trang lên GitHub (làm một lần)

1. Đăng ký/đăng nhập https://github.com → **New repository**, ví dụ tên `mo-hinh-3d`, chọn **Public** → Create.
2. Trong kho mới: bấm **uploading an existing file** (hoặc **Add file → Upload files**).
3. Giải nén file zip, kéo **toàn bộ nội dung bên trong** (`index.html`, `models.json`, thư mục `models`, `thumbs`) vào → **Commit changes**.
   `index.html` phải nằm ngay ngoài cùng của kho.
4. **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main`, thư mục `/ (root)` → **Save**.
5. Đợi 1–2 phút. Địa chỉ trang: `https://TEN-TAI-KHOAN.github.io/mo-hinh-3d/`

## Thêm mẫu ngay trên web

1. Tạo token: https://github.com/settings/personal-access-tokens/new
   - Repository access: **Only select repositories** → chọn kho `mo-hinh-3d`
   - Permissions → Repository permissions → **Contents: Read and write**
   - Bấm Generate, sao chép mã `github_pat_…` (chỉ hiện một lần)
2. Mở trang của bạn → **Quản trị** → dán token → Đăng nhập.
3. Bấm **+ Thêm mẫu**, chọn file `.html`, đặt tên, (nên chọn thêm ảnh chụp màn hình làm ảnh bìa) → **Lưu lên trang**.
4. Sau 1–2 phút mọi người sẽ thấy mẫu mới.

## Chia sẻ

- **Chia sẻ trang**: link tới cả thư viện.
- **Chia sẻ** trên từng mẫu: link mở thẳng mô hình đó.

## Lưu ý

- Trang và các file mô hình là **công khai**: ai có link đều xem và tải được. Đừng đưa lên bản vẽ cần giữ kín.
- **Không gửi token cho ai.** Ai có token là sửa được kho. Lộ thì vào GitHub xoá token và tạo mới.
- Chỉ tải lên file HTML do bạn tạo hoặc bạn tin tưởng.
- File mô hình tối đa 25 MB. Mô hình dùng thư viện 3D tải từ internet nên người xem cần có mạng.
- Xoá một mẫu chỉ gỡ khỏi trang; lịch sử của kho GitHub vẫn còn giữ file cũ.
