# 🔧 Khắc Phục Lỗi "Failed to fetch"

## Nguyên nhân phổ biến:

### 1. ❌ Mở file trực tiếp từ file://

**Vấn đề:** Nếu bạn double-click file `index.html` để mở, trình duyệt sẽ dùng protocol `file://` thay vì `http://`, gây ra lỗi CORS.

**Giải pháp:** Chạy website qua HTTP server:

```bash
# Cách 1: Python
python -m http.server 8080

# Cách 2: Node.js
npx http-server -p 8080

# Cách 3: PHP
php -S localhost:8080
```

Sau đó mở: `http://localhost:8080`

### 2. ❌ Web App URL chưa được cấu hình

**Kiểm tra:**
- Mở file `index.html`
- Tìm dòng: `const API_URL = ...`
- Đảm bảo URL không còn chữ `YOUR_APPS_SCRIPT_WEB_APP_URL_HERE`
- URL phải có dạng: `https://script.google.com/macros/s/.../exec`

### 3. ❌ Apps Script chưa được deploy đúng

**Kiểm tra:**
1. Vào Google Apps Script Editor
2. Click **Deploy** > **Manage deployments**
3. Đảm bảo:
   - ✅ **Execute as:** Me
   - ✅ **Who has access:** Anyone (QUAN TRỌNG!)
   - ✅ Status: Active

**Nếu chưa đúng:**
- Click ✏️ **Edit**
- Thay đổi "Who has access" thành **Anyone**
- Click **Deploy**
- Copy URL mới và cập nhật vào `index.html`

### 4. ❌ Apps Script chưa được authorize

**Kiểm tra:**
1. Vào Google Apps Script Editor
2. Chạy function `doPost` hoặc `setupSheet` một lần
3. Cho phép quyền truy cập khi được hỏi

### 5. ❌ URL bị sai hoặc không tồn tại

**Kiểm tra:**
- Mở Web App URL trực tiếp trong trình duyệt
- Nếu thấy lỗi "Script function not found" → Code chưa được lưu
- Nếu thấy "You need permission" → Chưa set "Anyone" access

## Cách kiểm tra từng bước:

### Bước 1: Kiểm tra Console
1. Mở website trong trình duyệt
2. Nhấn **F12** để mở Developer Tools
3. Vào tab **Console**
4. Thử submit form
5. Xem lỗi chi tiết trong Console

### Bước 2: Test Web App URL trực tiếp

Mở URL này trong trình duyệt (thay YOUR_URL bằng Web App URL):
```
YOUR_URL?test=1
```

Nếu thấy JSON response → Web App hoạt động
Nếu thấy lỗi → Kiểm tra Apps Script deployment

### Bước 3: Test với curl (nếu có)

```bash
curl -X POST "YOUR_WEB_APP_URL" \
  -H "Content-Type: application/json" \
  -d '{"phone":"0123456789","quantity":1,"method":"pickup","note":"test","address":null}'
```

Nếu thấy JSON response → Web App hoạt động

## Checklist nhanh:

- [ ] Đang chạy website qua HTTP server (không phải file://)
- [ ] Web App URL đã được cập nhật trong index.html
- [ ] Apps Script đã được deploy với "Who has access: Anyone"
- [ ] Apps Script đã được authorize
- [ ] Function `doPost` tồn tại trong Apps Script
- [ ] Không có lỗi trong Apps Script Execution log

## Vẫn không được?

1. **Kiểm tra Execution log trong Apps Script:**
   - Vào Apps Script Editor
   - Click **Executions** (bên trái)
   - Xem có lỗi gì không

2. **Thử tạo deployment mới:**
   - Deploy > Manage deployments
   - Xóa deployment cũ
   - Tạo deployment mới
   - Copy URL mới

3. **Kiểm tra Network tab:**
   - F12 > Network tab
   - Submit form
   - Xem request có được gửi không
   - Xem response là gì

4. **Test với Postman hoặc công cụ tương tự:**
   - Gửi POST request trực tiếp đến Web App URL
   - Xem có nhận được response không
