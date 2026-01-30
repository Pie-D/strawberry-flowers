/**
 * Google Apps Script Web App
 * Nhận POST request từ website và ghi vào Google Sheet
 * 
 * HƯỚNG DẪN SỬ DỤNG:
 * 1. Mở Google Sheets, tạo sheet mới
 * 2. Vào Tools > Script editor
 * 3. Copy toàn bộ code này vào editor
 * 4. Tạo function doPost như bên dưới
 * 5. Deploy > New deployment > Type: Web app
 * 6. Execute as: Me
 * 7. Who has access: Anyone
 * 8. Deploy và copy Web App URL
 * 9. Dán URL vào biến WEB_APP_URL trong index.html
 */

// Sử dụng doGet thay vì doPost để tránh CORS issues
function doGet(e) {
  return doPost(e);
}

function doPost(e) {
  try {
    let data;
    
    // Xử lý cả POST và GET requests
    if (e.postData) {
      // POST request với JSON
      data = JSON.parse(e.postData.contents);
    } else {
      // GET request với query parameters (fallback để tránh CORS)
      data = {
        phone: e.parameter.phone || '',
        quantity: parseInt(e.parameter.quantity) || 0,
        note: e.parameter.note || '',
        method: e.parameter.method || '',
        address: e.parameter.address || '',
        deliveryDate: e.parameter.deliveryDate || '',
        deliveryTime: e.parameter.deliveryTime || '',
        deliveryDateTime: e.parameter.deliveryDateTime || ''
      };
    }
    
    // Lấy sheet hiện tại (sheet đang mở)
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Tạo timestamp
    const timestamp = new Date();
    const timeString = Utilities.formatDate(
      timestamp, 
      Session.getScriptTimeZone(), 
      'yyyy-MM-dd HH:mm:ss'
    );
    
    // Chuẩn bị dữ liệu để ghi: time, phone, quantity, note, method, address, deliveryDateTime
    const deliveryDateTime = data.deliveryDateTime || (data.deliveryDate && data.deliveryTime ? `${data.deliveryDate} ${data.deliveryTime}` : '');
    
    const rowData = [
      timeString,
      data.phone || '',
      data.quantity || 0,
      data.note || '',
      data.method || '',
      data.address || '',
      deliveryDateTime
    ];
    
    // Append row vào sheet
    sheet.appendRow(rowData);
    
    // Return success response
    // Sử dụng HtmlService để có thể set CORS headers
    return HtmlService.createHtmlOutput(
      JSON.stringify({
        success: true,
        message: 'Đơn hàng đã được tạo thành công!'
      })
    )
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .setContent('application/json');
      
  } catch (error) {
    // Return error response
    return HtmlService.createHtmlOutput(
      JSON.stringify({
        success: false,
        message: 'Lỗi: ' + error.toString()
      })
    )
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .setContent('application/json');
  }
}

/**
 * Function để tạo headers cho sheet (chạy 1 lần)
 * Chạy function này trong Script Editor để tạo header row
 */
function setupSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  // Kiểm tra xem đã có header chưa
  const firstRow = sheet.getRange(1, 1, 1, 7).getValues()[0];
  
  if (firstRow[0] !== 'time') {
    // Tạo header row
    sheet.getRange(1, 1, 1, 7).setValues([[
      'time',
      'phone',
      'quantity',
      'note',
      'method',
      'address',
      'deliveryTime'
    ]]);
    
    // Format header row
    const headerRange = sheet.getRange(1, 1, 1, 7);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#4285f4');
    headerRange.setFontColor('#ffffff');
    
    Logger.log('Header đã được tạo thành công!');
  } else {
    Logger.log('Header đã tồn tại!');
  }
}
