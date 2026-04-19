// 如果您是直接從 Google 試算表上方的「擴充功能」>「Apps Script」建立這個指令碼，
// 它就會直接與該試算表綁定，不需要填寫任何 ID！

function doPost(e) {
  try {
    // 取得當前綁定的試算表 (Active Spreadsheet)
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = JSON.parse(e.postData.contents);
    
    // 如果試算表是空的，先寫入標題列 (第一行)
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["date", "nickname", "items", "rating", "feedback", "totalPrice"]);
    }
    
    // 將送來的 JSON 資料寫入試算表
    sheet.appendRow([
      data.date,
      data.nickname,
      data.items,
      data.rating,
      data.feedback,
      data.totalPrice || 0
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({"status": "success"}))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({"status": "error", "message": error.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    // 取得當前綁定的試算表 (Active Spreadsheet)
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({"status": "success", "data": []}))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // 扣除第一行的標題，將資料整理成 JSON 格式
    const headers = data[0];
    
    // 如果舊的試算表第一行沒有 totalPrice 欄位，自動加上
    if (!headers.includes("totalPrice")) {
      headers.push("totalPrice");
      try {
        sheet.getRange(1, headers.length).setValue("totalPrice");
      } catch(e) {}
    }
    
    const rows = data.slice(1);
    
    const formattedData = rows.map(row => {
      let obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    
    // 回傳 JSON 給商家後台使用
    return ContentService.createTextOutput(JSON.stringify({"status": "success", "data": formattedData}))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({"status": "error", "message": error.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
