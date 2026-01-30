from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, field_validator
from typing import Literal, Optional
from datetime import datetime
import gspread
from google.oauth2.service_account import Credentials
import os

app = FastAPI(title="Strawberry Flowers Order API")

# CORS middleware để frontend có thể gọi API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Trong production nên chỉ định domain cụ thể
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class OrderRequest(BaseModel):
    phone: str = Field(..., description="Số điện thoại")
    quantity: int = Field(..., gt=0, description="Số lượng")
    note: Optional[str] = Field(None, description="Ghi chú")
    method: Literal["pickup", "delivery"] = Field(..., description="Phương thức nhận hàng")
    address: Optional[str] = Field(None, description="Địa chỉ (bắt buộc nếu delivery)")
    
    @field_validator('address')
    @classmethod
    def validate_address(cls, v, info):
        if info.data.get('method') == 'delivery' and not v:
            raise ValueError('Địa chỉ là bắt buộc khi chọn delivery')
        return v

class OrderResponse(BaseModel):
    success: bool
    message: str

# Google Sheets setup
SCOPE = [
    "https://spreadsheets.google.com/feeds",
    "https://www.googleapis.com/auth/drive"
]

def get_google_sheets_client():
    """Khởi tạo Google Sheets client"""
    # Lấy credentials từ biến môi trường hoặc file
    creds_json = os.getenv('GOOGLE_CREDENTIALS_JSON')
    if creds_json:
        import json
        creds_dict = json.loads(creds_json)
        creds = Credentials.from_service_account_info(creds_dict, scopes=SCOPE)
    else:
        # Hoặc đọc từ file
        creds_file = os.getenv('GOOGLE_CREDENTIALS_FILE', 'credentials.json')
        creds = Credentials.from_service_account_file(creds_file, scopes=SCOPE)
    
    return gspread.authorize(creds)

def append_to_sheet(phone: str, quantity: int, note: str, method: str, address: Optional[str]):
    """Append row vào Google Sheet"""
    try:
        client = get_google_sheets_client()
        spreadsheet_id = os.getenv('GOOGLE_SHEET_ID')
        sheet_name = os.getenv('GOOGLE_SHEET_NAME', 'Sheet1')
        
        if not spreadsheet_id:
            raise ValueError("GOOGLE_SHEET_ID không được cấu hình")
        
        spreadsheet = client.open_by_key(spreadsheet_id)
        worksheet = spreadsheet.worksheet(sheet_name)
        
        # Tạo timestamp
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        # Append row: time, phone, quantity, note, method, address
        row = [timestamp, phone, quantity, note or "", method, address or ""]
        worksheet.append_row(row)
        
        return True
    except Exception as e:
        print(f"Lỗi khi ghi vào Google Sheet: {str(e)}")
        raise

@app.get("/")
async def root():
    return {"message": "Strawberry Flowers Order API"}

@app.post("/api/order", response_model=OrderResponse)
async def create_order(order: OrderRequest):
    """
    Tạo đơn hàng mới và ghi vào Google Sheet
    """
    try:
        append_to_sheet(
            phone=order.phone,
            quantity=order.quantity,
            note=order.note or "",
            method=order.method,
            address=order.address
        )
        
        return OrderResponse(
            success=True,
            message="Đơn hàng đã được tạo thành công!"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Lỗi khi tạo đơn hàng: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
