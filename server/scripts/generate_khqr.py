import sys
import json
import os
import base64
from bakong_khqr import KHQR

def generate_qr(amount, currency="USD", bill_number=None):
    # Use the provided token or default to a test token
    token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhIjp7ImlkIjoiMmRjMDlmYzBhOGMxNDhiNyJ9LCJpYXQiOjE3NzQxMDYxNTIsImV4cCI6MTc4MTg4MjE1Mn0.0G27a4VgoxLypxjcoec8bhpc42LOao8VFzR-OZwcMYs"
    
    try:
        khqr = KHQR(token)
        
        # Generate QR - returns a string (QR data)
        qr_data = khqr.create_qr(
            bank_account='mao_puth2@bkrt',
            merchant_name='Khmer Connect',
            merchant_city='Phnom Penh',
            amount=float(amount),
            currency=currency,
            store_label='KhmerConnect',
            bill_number=bill_number or f"ORD{abs(hash(str(amount))) % 100000}",
            terminal_label='Online',
            phone_number='85500000000',
            static=False,
            expiration=5  # 5 minutes
        )
        
        # Generate QR image - takes the string and returns file path
        png_path = khqr.qr_image(qr_data)
        
        # Read the PNG and convert to base64
        with open(png_path, "rb") as f:
            qr_base64 = base64.b64encode(f.read()).decode('utf-8')
        
        # Return result
        result = {
            "qr_data": qr_data,
            "qr_image": f"data:image/png;base64,{qr_base64}",
            "expiration": 5
        }
        
        print(json.dumps(result))
        
        # Clean up the temp file
        if os.path.exists(png_path):
            os.remove(png_path)
            
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) > 1:
        amount = sys.argv[1]
        currency = sys.argv[2] if len(sys.argv) > 2 else "USD"
        bill_number = sys.argv[3] if len(sys.argv) > 3 else None
        generate_qr(amount, currency, bill_number)
    else:
        print(json.dumps({"error": "Missing amount parameter"}))
        sys.exit(1)