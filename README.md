# ClassConnect — Student WhatsApp Messenger

A simple, responsive web application for class teachers to upload a student Excel sheet (`.xlsx` or `.xls`), review phone numbers, compose personalized messages with `{StudentName}`, preview them, and send directly from their own WhatsApp account via **WhatsApp Web** (QR code scan).

## Quick Start

1. Double-click **`start.bat`** (or run `npm start`) to start the server and open `http://localhost:3000`.
2. Click **Connect WhatsApp Web** in the top-right corner and scan the QR code from **WhatsApp → Linked Devices → Link a Device** on your phone.
3. Upload your student Excel sheet (`.xlsx` or `.xls`), review the phone numbers, compose your message with `{StudentName}`, confirm consent, and click **Send**.

## Security & Student Privacy

- Uploaded `.xlsx` / `.xls` files are parsed in memory (`multer.memoryStorage`) and never written to disk.
- Delivery audit logs (with masked phone numbers) are encrypted at rest using **AES-256-GCM** in `data/`.
- Your WhatsApp Web session stays local on this machine under `data/wwebjs_auth`.

## Running Tests

```powershell
npm test
```
