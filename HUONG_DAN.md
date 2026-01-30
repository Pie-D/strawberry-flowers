# 📖 Hướng Dẫn Chi Tiết - Setup Google Apps Script & Google Sheet

## Bước 1: Tạo Google Sheet

1. Truy cập [Google Sheets](https://sheets.google.com)
2. Click **Blank** để tạo sheet mới
3. Đặt tên sheet (ví dụ: "Đơn hàng hoa dâu tây")
4. **QUAN TRỌNG:** 
   - ❌ **KHÔNG CẦN** tạo header hay bảng sẵn
   - ❌ **KHÔNG CẦN** điền gì vào sheet
   - ✅ Chỉ cần tạo sheet trống là đủ
   - ✅ Code sẽ tự động tạo header và format sau

## Bước 2: Mở Google Apps Script Editor

1. Trong Google Sheet vừa tạo, vào menu **Tools** (Công cụ)
2. Chọn **Script editor** (Trình chỉnh sửa tập lệnh)
3. Một tab mới sẽ mở với Google Apps Script Editor

## Bước 3: Copy Code vào Apps Script

1. Mở file `apps-script.js` trong project của bạn
2. **Copy toàn bộ nội dung** từ file đó
3. Quay lại Google Apps Script Editor
4. **Xóa hết code mặc định** (nếu có)
5. **Paste code** vừa copy vào

Code sẽ trông như thế này:

```javascript
function doPost(e) {
  try {
    // Parse JSON từ POST request
    const data = JSON.parse(e.postData.contents);
    
    // Lấy sheet hiện tại (sheet đang mở)
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Tạo timestamp
    const timestamp = new Date();
    const timeString = Utilities.formatDate(
      timestamp, 
      Session.getScriptTimeZone(), 
      'yyyy-MM-dd HH:mm:ss'
    );
    
    // Chuẩn bị dữ liệu để ghi: time, phone, quantity, note, method, address
    const rowData = [
      timeString,
      data.phone || '',
      data.quantity || 0,
      data.note || '',
      data.method || '',
      data.address || ''
    ];
    
    // Append row vào sheet
    sheet.appendRow(rowData);
    
    // Return success response
    return ContentService
      .createTextOutput(JSON.stringify({
        success: true,
        message: 'Đơn hàng đã được tạo thành công!'
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    // Return error response
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        message: 'Lỗi: ' + error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function setupSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  // Kiểm tra xem đã có header chưa
  const firstRow = sheet.getRange(1, 1, 1, 6).getValues()[0];
  
  if (firstRow[0] !== 'time') {
    // Tạo header row
    sheet.getRange(1, 1, 1, 6).setValues([[
      'time',
      'phone',
      'quantity',
      'note',
      'method',
      'address'
    ]]);
    
    // Format header row
    const headerRange = sheet.getRange(1, 1, 1, 6);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#4285f4');
    headerRange.setFontColor('#ffffff');
    
    Logger.log('Header đã được tạo thành công!');
  } else {
    Logger.log('Header đã tồn tại!');
  }
}
```

4. Click **Save** (💾) hoặc nhấn `Ctrl+S` (Windows) / `Cmd+S` (Mac)
5. Đặt tên project (ví dụ: "Strawberry Flowers API")

## Bước 4: Tạo Header cho Sheet (Chạy setupSheet)

1. Ở trên cùng của editor, bạn sẽ thấy dropdown chọn function
2. Chọn function **`setupSheet`** từ dropdown
3. Click nút **Run** ▶️ (màu xanh)
4. Lần đầu tiên, Google sẽ yêu cầu **Authorization** (Ủy quyền):
   - Click **Review permissions** (Xem lại quyền)
   - Chọn tài khoản Google của bạn
   - Click **Advanced** (Nâng cao)
   - Click **Go to [Project Name] (unsafe)** (Đi tới [Tên dự án] (không an toàn))
   - Click **Allow** (Cho phép)
5. Quay lại editor, click **Run** ▶️ lại
6. Kiểm tra **Execution log** (Nhật ký thực thi) ở dưới - sẽ thấy "Header đã được tạo thành công!"
7. Quay lại Google Sheet - bạn sẽ thấy header row với các cột: time, phone, quantity, note, method, address

## Bước 5: Deploy Web App

1. Trong Apps Script Editor, click **Deploy** (Triển khai) ở góc trên bên phải
2. Chọn **New deployment** (Triển khai mới)
3. Click icon ⚙️ **Select type** (Chọn loại)
4. Chọn **Web app** (Ứng dụng web)
5. Điền thông tin:
   - **Description** (Mô tả): "Strawberry Flowers Order API" (hoặc tên bạn muốn)
   - **Execute as**: Chọn **Me** (Tôi)
   - **Who has access**: Chọn **Anyone** (Bất kỳ ai)
6. Click **Deploy** (Triển khai)
7. **QUAN TRỌNG:** Copy **Web App URL** (URL ứng dụng web) - sẽ có dạng:
   ```
   https://script.google.com/macros/s/AKfycby.../exec
   ```
8. Click **Done** (Xong)

## Bước 6: Cấu hình Frontend

1. Mở file `index.html` trong project
2. Tìm dòng này (khoảng dòng 367):
   ```javascript
   const API_URL = 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';
   ```
3. Thay thế `YOUR_APPS_SCRIPT_WEB_APP_URL_HERE` bằng Web App URL bạn vừa copy
4. Ví dụ:
   ```javascript
   const API_URL = 'https://script.google.com/macros/s/AKfycby.../exec';
   ```
5. Lưu file

## Bước 7: Test thử

1. Mở file `index.html` trong trình duyệt
2. Điền form đặt hàng
3. Click "Đặt Hàng"
4. Kiểm tra Google Sheet - bạn sẽ thấy dữ liệu mới được thêm vào!

## ⚠️ Lưu ý quan trọng

### Nếu bạn chỉnh sửa code Apps Script:
- Sau khi sửa code, bạn **PHẢI** tạo deployment mới hoặc update deployment cũ
- Vào **Deploy** > **Manage deployments** (Quản lý triển khai)
- Click icon ✏️ **Edit** (Chỉnh sửa) bên cạnh deployment
- Click **New version** (Phiên bản mới)
- Click **Deploy** (Triển khai)

### Nếu gặp lỗi CORS:
- Đảm bảo đã chọn **"Who has access: Anyone"** khi deploy
- Kiểm tra lại Web App URL đã đúng chưa

### Nếu không thấy dữ liệu trong Sheet:
- Kiểm tra function `setupSheet()` đã chạy chưa
- Kiểm tra **Execution log** trong Apps Script Editor xem có lỗi không
- Đảm bảo bạn đang mở đúng Sheet (sheet đang active)

## 🎉 Hoàn thành!

Bây giờ website của bạn đã sẵn sàng! Mỗi khi có đơn hàng mới, dữ liệu sẽ tự động được ghi vào Google Sheet.
