# Strawberry Flowers - Landing Page Đặt Hàng

Website đơn giản để đặt hàng hoa dâu tây, sử dụng Google Apps Script Web App để lưu đơn hàng vào Google Sheet.

## Cấu trúc

```
strawberry-flowers/
├── index.html           # Landing page với form đặt hàng
├── apps-script.js       # Code Google Apps Script
├── images/              # Thư mục chứa ảnh feedback
└── README.md           # Hướng dẫn này
```

## Hướng dẫn cài đặt

### Bước 1: Tạo Google Sheet

1. Tạo Google Sheet mới tại [Google Sheets](https://sheets.google.com)
2. Đặt tên sheet (ví dụ: "Đơn hàng hoa dâu tây")

### Bước 2: Tạo Google Apps Script Web App

1. Trong Google Sheet, vào **Tools** > **Script editor**
2. Xóa code mặc định và copy toàn bộ nội dung từ file `apps-script.js`
3. Lưu project (Ctrl+S hoặc Cmd+S)
4. Chạy function `setupSheet()` một lần để tạo header:
   - Chọn function `setupSheet` từ dropdown
   - Click nút Run ▶️
   - Cho phép quyền truy cập nếu được hỏi
5. Deploy Web App:
   - Click **Deploy** > **New deployment**
   - Chọn icon ⚙️ (Settings) > **Select type** > **Web app**
   - Đặt tên mô tả (ví dụ: "Strawberry Flowers API")
   - **Execute as**: Me
   - **Who has access**: Anyone
   - Click **Deploy**
   - **Copy Web App URL** (dạng: `https://script.google.com/macros/s/.../exec`)

### Bước 3: Cấu hình Frontend

1. Mở file `index.html`
2. Tìm dòng:
   ```javascript
   const API_URL = 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';
   ```
3. Thay thế bằng Web App URL đã copy ở bước 2

### Bước 4: Chạy Website

Có 2 cách:

**Cách 1: Mở trực tiếp**
- Double-click file `index.html` để mở trong trình duyệt

**Cách 2: Dùng local server (khuyến nghị)**
```bash
# Python
python -m http.server 8080

# Node.js
npx http-server -p 8080
```

Sau đó mở: `http://localhost:8080`

## Cách hoạt động

1. Khách hàng điền form trên website
2. Click "Đặt Hàng"
3. Website gửi POST request đến Google Apps Script Web App
4. Apps Script nhận dữ liệu và ghi vào Google Sheet
5. Trả về thông báo thành công

## Format dữ liệu

**Request (từ website):**
```json
{
  "phone": "0123456789",
  "quantity": 5,
  "note": "Ghi chú đặc biệt",
  "method": "delivery",
  "address": "123 Đường ABC, Quận XYZ"
}
```

**Response (từ Apps Script):**
```json
{
  "success": true,
  "message": "Đơn hàng đã được tạo thành công!"
}
```

**Google Sheet sẽ có các cột:**
- time (timestamp)
- phone
- quantity
- note
- method
- address

## Lưu ý

- **Không cần** cài đặt Python, FastAPI hay Service Account
- **Không cần** server riêng - chỉ cần hosting tĩnh cho HTML
- Có thể deploy lên GitHub Pages, Netlify, Vercel, etc.
- Apps Script có giới hạn 6 phút/request và 20,000 requests/ngày (đủ cho website nhỏ)

## Troubleshooting

### Lỗi CORS khi gửi request
- Đảm bảo đã deploy Apps Script với "Who has access: Anyone"
- Kiểm tra lại Web App URL

### Không thấy dữ liệu trong Sheet
- Kiểm tra function `setupSheet()` đã chạy chưa
- Kiểm tra Apps Script có lỗi trong Execution log không

### Ảnh không hiển thị
- Đảm bảo đường dẫn ảnh đúng: `images/image_1.jpg`
- Nếu dùng local server, đảm bảo thư mục `images` cùng cấp với `index.html`
