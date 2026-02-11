# TikTok US Trending Hashtags Scraper

Tự động cào dữ liệu trending hashtags từ TikTok Creative Center (khu vực United States) và lưu vào Google Sheets.

## Tính năng

- ✅ Scrape top 20 trending hashtags từ TikTok Creative Center (US)
- ✅ Kết nối qua proxy US để lấy data chính xác
- ✅ Tự động lưu vào Google Sheets (append mode)
- ✅ Lọc duplicate hashtags
- ✅ Làm sạch data (xóa ký tự #)
- ✅ Backup data vào file JSON
- ✅ Chụp screenshot kết quả
- ✅ Headless/Non-headless mode

## Yêu cầu hệ thống

- Node.js v16+
- npm
- Google Cloud Service Account với quyền truy cập Google Sheets API
- Proxy US (đã cấu hình trong code)

## Cài đặt

### 1. Clone/Download dự án

```bash
cd "/Users/lequan/Documents/Social /tiktok trend"
```

### 2. Cài đặt dependencies

```bash
npm install
```

Packages sẽ được cài:
- `playwright` - Browser automation
- `googleapis` - Google Sheets API

### 3. Cài đặt Chromium browser

```bash
npx playwright install chromium
```

### 4. Cấu hình Google Sheets

1. Tạo Service Account trên Google Cloud Console
2. Enable Google Sheets API
3. Download credentials JSON
4. Copy `credentials.json.example` thành `credentials.json`
5. Paste nội dung credentials từ Google Cloud vào file
6. Share Google Sheet với email service account

**⚠️ Lưu ý:** File `credentials.json` chứa thông tin nhạy cảm, đã được thêm vào `.gitignore`

## Cấu hình

### File: `tiktok_scraper.js`

**Proxy Configuration:**
```javascript
const PROXY = {
    server: 'http://130.180.233.149:7720',
    username: 'udhoesxe',
    password: 'fgbdkvnitzs2'
};
```

**Google Sheets Configuration:**
```javascript
const SPREADSHEET_ID = '1xQuTxuWeYo4e4Pv3UHJriIk3ROzm-AMWaSnSZODNOh4';
const SHEET_NAME = 'Sheet1';
```

**Browser Mode:**
```javascript
headless: false  // true = chạy nền, false = hiển thị browser
```

## Cách sử dụng

### Chạy scraper

```bash
node tiktok_scraper.js
```

### Kết quả

Script sẽ:
1. Kết nối qua proxy US (Buffalo)
2. Mở TikTok Creative Center
3. Click "View More" để load thêm hashtags
4. Scrape 20 trending hashtags
5. Làm sạch data (xóa ký tự #)
6. Lưu vào Google Sheets (cột "Keyword")
7. Backup vào `us_hashtags_final.json`
8. Chụp screenshot vào `us_hashtags_final.png`

### Output

**Console:**
```
================================================================================
TikTok US Hashtags Scraper with Authenticated Proxy
================================================================================
Proxy: 130.180.233.149:7720 (Buffalo, US)
================================================================================

🌐 Connecting through US proxy...
📍 Opening TikTok Creative Center...
...
📊 Total hashtags: 20
...
✅ Saved 20 hashtags to Google Sheets
📊 Updated cells: 20
🔗 Spreadsheet: https://docs.google.com/spreadsheets/d/...

✅ Scraping completed successfully!
```

**Google Sheets:**
- Cột A (Keyword): Danh sách hashtags (không có #)
- Mode: Append (giữ data cũ, thêm data mới)

**Files tạo ra:**
- `us_hashtags_final.json` - Backup dữ liệu (format đầy đủ)
- `us_hashtags_final.png` - Screenshot trang TikTok

## Cấu trúc dự án

```
📁 tiktok trend/
├── 📄 tiktok_scraper.js       # Script chính
├── 📄 credentials.json        # Google Sheets credentials
├── 📄 package.json            # Node.js dependencies
├── 📄 package-lock.json       # Lock file
├── 📄 README.md               # Documentation
├── 📁 node_modules/           # Dependencies
├── 📄 us_hashtags_final.json  # Backup data (auto-generated)
└── 📄 us_hashtags_final.png   # Screenshot (auto-generated)
```

## Data Format

### JSON Output (`us_hashtags_final.json`)

```json
{
  "proxy": "130.180.233.149:7720 (Buffalo, US)",
  "region_detected": "Browse what's trending now in",
  "is_us_data": false,
  "url": "https://ads.tiktok.com/business/creativecenter/...",
  "total_hashtags": 20,
  "hashtags": [
    {
      "rank": 1,
      "hashtag": "# championsleague",
      "posts": "40K",
      "category": "Sports & Outdoor",
      "trend": "➡️  stable",
      "trend_value": "",
      "link": "https://ads.tiktok.com/business/..."
    }
  ],
  "scraped_at": "2026-02-11T02:10:54.218Z"
}
```

### Google Sheets Output

| Keyword |
|---------|
| championsleague |
| livebringfans |
| zerotohero |
| ... |

## Troubleshooting

### Lỗi: Proxy timeout
- Kiểm tra proxy credentials
- Thử proxy khác
- Tăng timeout trong code

### Lỗi: Google Sheets authentication
- Kiểm tra `credentials.json` có đúng định dạng
- Verify service account có quyền truy cập sheet
- Check SPREADSHEET_ID có đúng

### Lỗi: Không lấy được hashtags
- Kiểm tra TikTok có đổi UI structure
- Update selectors trong code
- Tăng thời gian `waitForTimeout`

### Browser không hiển thị
- Đổi `headless: true` thành `headless: false`

## Tính năng nâng cao

### Thay đổi time range

Hiện tại: **Last 7 days**

Các options khác:
- Last 30 days
- Last 120 days

*(Chưa implement, cần update code)*

### Thay đổi region

Hiện tại: **United States** (qua proxy)

Để đổi region khác: Thay đổi proxy hoặc update code để click region selector.

## Lưu ý

⚠️ **Quan trọng:**
- Script sử dụng proxy US để lấy data chính xác
- Data được append vào Google Sheets (không ghi đè)
- Proxy credentials được hardcode (bảo mật kém, nên dùng env variables)
- TikTok có thể thay đổi UI → cần update selectors

## License

MIT

## Author

Built with ❤️ using Playwright & Google Sheets API
