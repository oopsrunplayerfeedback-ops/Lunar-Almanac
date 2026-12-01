# Lunar Almanac – Lunar Calendar & Astrology

Website tĩnh bằng tiếng Anh, tên hiển thị **Lunar Almanac** (đổi ở một chỗ duy nhất: `name` trong `site.config.json`; logo, chân trang, tiêu đề, dữ liệu cho Google, thẻ chia sẻ, manifest và trang 404 đều tự theo). Nội dung: lịch âm Trung Quốc hôm nay, xem ngày tốt, 12 con giáp, Tử Vi (Zi Wei Dou Shu), Bát Tự (BaZi), Kinh Dịch (I Ching), Tarot, bản đồ sao, thần số học, chỉ tay và tướng mặt. Mọi phép tính chạy trên trình duyệt của khách, không cần máy chủ.

## Website có gì

- **Trang chủ "Chinese Calendar Today"**, thứ tự trên điện thoại: ngày âm/dương, vùng lịch và ngày tốt hay xấu → **giờ tốt ngay dưới ngày âm** → việc nên làm và nên cân nhắc → chi tiết (12 khung giờ, bảng 7 việc) → **Latest Articles** (4 bài mới nhất) → 4 lối tắt.
- **Blog** tại `/blog/` (12 bài mỗi trang, mới nhất trước), mỗi bài ở `/blog/<slug>/` và có nút dẫn tới công cụ liên quan. Xem mục "Viết bài" bên dưới.
- **Khoảng 14.200 trang chuẩn SEO**: lịch từng ngày 2000–2035, lịch tháng, lịch năm, ngày tốt theo việc (12/2026 trở đi), con giáp theo năm sinh 1940–2030, 12 con giáp, Tết Nguyên Đán 2024–2035, 64 quẻ, 78 lá Tarot, sao và cung Tử Vi, 12 cung hoàng đạo, các con số thần số học.
- **"Hôm nay" theo giờ trên máy của khách**, ngày âm theo lịch đặt trong `calendar` của `site.config.json` (mặc định Trung Quốc, UTC+8). Khách có thể đổi sang lịch Việt Nam hoặc Hàn Quốc; mọi phần trên trang (thẻ đầu trang, chi tiết, đếm ngược, liên kết "Today's calendar page") đổi theo cùng lúc. Ví dụ 6/2/2027: lịch Trung Quốc là mùng 1 Tết, lịch Hàn Quốc vẫn là 30 tháng Chạp, và liên kết dẫn đúng ngày của vùng đã chọn.
- **Hồ sơ sinh có hai chế độ múi giờ**: Automatic tự tính lại mỗi khi sửa nơi sinh, ngày hoặc giờ sinh (kể cả giờ mùa hè, ví dụ Seoul tháng 7/1988 là UTC+10); Manual giữ nguyên số bạn nhập, kể cả UTC+0.
- **Phông chữ nằm sẵn trong web** (không gọi Google Fonts), nên trang tải được ở mọi nước, kể cả Trung Quốc.
- **Trang chủ tải nhẹ**: các trang lịch dùng gói `cal.js` khoảng 61 KB (nén), các công cụ khác dùng `app.js` đầy đủ.

## Đưa lên GitHub bằng GitHub Desktop

1. Giải nén gói này **đè lên** thư mục dự án `tu-vi` trên máy (thư mục đang liên kết với GitHub Desktop).
2. Nếu GitHub Desktop vẫn thấy tệp `assets/fonts/thienco-serif.woff`, xóa nó (đã đổi tên thành `almanac-serif.woff`). Các tệp cũ có tên tiếng Việt trong `src/` cũng xóa được nếu còn.
3. Mở GitHub Desktop → ghi một dòng mô tả (ví dụ "Lunar Almanac + blog") → **Commit to main** → **Push origin**.
4. Cloudflare Pages tự dựng lại sau mỗi lần đẩy (khoảng 2–3 phút). GitHub Actions cũng dựng bản github.io như trước.

Hồ sơ, vùng lịch và giao diện sáng/tối khách đã lưu trên trình duyệt vẫn giữ nguyên sau khi đổi tên; mọi đường dẫn cũ cũng giữ nguyên.

## Kết nối Cloudflare Pages

1. Cloudflare → **Workers & Pages** → **Create** → tab **Pages** → **Connect to Git** → chọn kho `tu-vi`.
2. Framework preset: **None**. Build command: `node scripts/generate.mjs`. Build output directory: `dist`.
3. **Environment variables** (Production): `SITE_URL` = địa chỉ thật (lúc chưa có tên miền thì dùng `https://ten-du-an.pages.dev`), `BASE_PATH` = `/`.
4. Bấm **Save and Deploy**.

Địa chỉ `...pages.dev` và các bản preview của từng lần đẩy đều tự gắn `noindex`, nên không tranh chỗ trên Google với tên miền chính. Khi gắn tên miền riêng, đổi `SITE_URL` thành tên miền đó rồi dựng lại.

**Dựng lại hằng ngày (nên bật):** Cloudflare chỉ dựng khi bạn đẩy mã. Để bài hẹn giờ tự hiện ra và các liên kết "năm nay" luôn đúng, làm theo hướng dẫn ở đầu tệp `.github/workflows/cloudflare-rebuild.yml` (tạo Deploy hook trong Cloudflare, dán vào secret `CF_DEPLOY_HOOK` trên GitHub). Mỗi ngày dựng một lần, khoảng 30 lần/tháng, thấp hơn nhiều so với giới hạn 500 lần/tháng của gói miễn phí.

## Viết bài (blog)

Mỗi bài là một tệp Markdown trong `content/posts/`, ảnh bìa đặt trong `content/images/`.

1. Sao chép `content/posts/_template.md` thành tệp mới, ví dụ `what-is-a-solar-term.md` (tệp bắt đầu bằng `_` không bao giờ được đăng).
2. Điền phần đầu tệp:
   - `title`: tiêu đề, nên dưới 60 ký tự.
   - `slug`: địa chỉ bài, chữ thường và dấu gạch ngang. **Đã đăng thì đừng đổi slug.**
   - `publishedAt`: ngày giờ **kèm múi giờ**, ví dụ `"2026-12-05T09:00:00+09:00"` (giờ Hàn Quốc). Bài cùng ngày được xếp theo giờ này, mới nhất trước.
   - `description`: 1–2 câu, dưới 160 ký tự (hiện trên Google và khi chia sẻ).
   - `image`: tên tệp ảnh trong `content/images/` (nên 1200×630), `imageAlt`: mô tả ảnh.
   - `tool`: công cụ liên quan, một trong `today`, `chinese-calendar`, `lunar-date-converter`, `auspicious-days`, `zi-wei-dou-shu`, `bazi`, `chinese-zodiac`, `chinese-zodiac-compatibility`, `chinese-new-year`, `birth-chart`, `numerology`, `i-ching`, `tarot`.
   - `draft`: `true` là bản nháp (không hiện ở đâu cả), `false` là đăng.
3. Viết nội dung bên dưới: `## Tiêu đề phụ`, đoạn văn, danh sách `- `, liên kết `[chữ](/lunar-date-converter/)`, ảnh `![mô tả](ten-anh.jpg)`, bảng `| a | b |`.
4. Đẩy lên bằng GitHub Desktop.

- **Gỡ bài**: đổi `draft: true` rồi đẩy lên. Bài biến mất khỏi trang chủ, `/blog/` và sitemap.
- **Hẹn giờ**: đặt `publishedAt` trong tương lai và `draft: false`. Bài sẽ hiện ở lần dựng đầu tiên sau giờ đó (cần bật dựng lại hằng ngày ở trên).
- **Nếu bài bị lỗi** (thiếu tiêu đề, mô tả trống, trùng slug, sai ngày giờ, không thấy ảnh, tên công cụ sai), lần dựng sẽ dừng và ghi rõ tên tệp cùng lỗi trong nhật ký dựng của Cloudflare; website đang chạy vẫn giữ bản cũ. Bản nháp bị lỗi chỉ cảnh báo, không chặn.
- Ảnh của bản nháp không được đưa lên web cho tới khi bài được đăng.

Có sẵn 7 bài: 2 bài đã đăng (1/12/2026, 9:00 và 15:00) và 5 bản nháp. Muốn đăng bài nháp nào thì đổi `draft: false` và cập nhật `publishedAt`.

## Đường dẫn cũ của bản tiếng Việt

Các đường dẫn cũ (ví dụ `/lich-am/2026/12/01/`, `/la-so-tu-vi/`, `/kinh-dich/que-1-thuan-can/`) tự chuyển sang trang tiếng Anh tương ứng. Toàn bộ 14.232 địa chỉ cũ đã được kiểm tra, đều tới đúng trang có thật.

- Trên **Cloudflare Pages**: tệp `_redirects` tạo chuyển hướng vĩnh viễn (301), đúng chuẩn Google khi đổi địa chỉ.
- Trên **GitHub Pages**: trang 404 tự chuyển khách sang địa chỉ mới (GitHub Pages không hỗ trợ 301).

Bảng đối chiếu nằm trong `scripts/redirects.mjs`.

## Bản xem trước bị ẩn khỏi Google

Khi `SITE_URL` là địa chỉ `...github.io` hoặc `...pages.dev`, mọi trang tự gắn `noindex` và không có sitemap. Như vậy Google không lập chỉ mục bản xem trước, tránh trùng lặp với tên miền chính. Khi `SITE_URL` là tên miền riêng, chế độ này tự tắt.

## Cấu hình (`site.config.json`)

Thiếu tệp này web vẫn dựng được bằng giá trị mặc định.

| Mục | Ý nghĩa |
| --- | --- |
| `name`, `tagline` | Tên hiển thị và dòng giới thiệu |
| `contact` | Email liên hệ, nên điền trước khi xin AdSense |
| `googleSiteVerification` | Mã xác minh Google Search Console |
| `adsenseClient` | Mã AdSense dạng `ca-pub-1234567890123456`. Điền vào thì web tự gắn mã quảng cáo, tạo `ads.txt` và thêm đoạn quảng cáo vào trang Privacy |
| `calendar` | Lịch mặc định: `CN` (Trung Quốc), `VN` hoặc `KR` |
| `calendarFrom`, `calendarTo` | Khoảng năm có trang lịch từng ngày |
| `indexDaysFrom`, `indexDaysTo` | Chỉ các năm này được đưa lên Google; các năm khác vẫn xem được nhưng gắn `noindex` (tránh nội dung mỏng) |
| `ageFrom`, `ageTo` | Khoảng năm sinh có trang con giáp |
| `luckyDaysFrom`, `luckyDaysTo` | Khoảng tháng có trang ngày tốt theo việc |
| `newYearFrom`, `newYearTo` | Khoảng năm có trang Tết Nguyên Đán riêng |
| `preview` | `true` để luôn ẩn khỏi Google, `false` để luôn hiện |
| `stats` | Firebase cho thanh người online (tùy chọn, xem `firebase-rules.json`) |

## Khi có tên miền riêng

1. Gắn tên miền trong Cloudflare Pages → **Custom domains**.
2. Đổi biến `SITE_URL` thành `https://ten-mien-cua-ban.com`, rồi bấm **Retry deployment** (hoặc đẩy mã mới).
3. Đăng ký tên miền trong Google Search Console, gửi `sitemap.xml`.
4. Xin AdSense: điền `adsenseClient`, rồi bật thông báo đồng ý cookie (Privacy & messaging) ngay trong tài khoản AdSense cho khách châu Âu và Anh.

Số tệp hiện khoảng 14.240, dưới giới hạn 20.000 tệp của Cloudflare Pages miễn phí. Mỗi bài viết thêm 1–2 tệp (trang bài và ảnh), mỗi 12 bài thêm 1 trang danh sách, nên còn chỗ cho hàng nghìn bài. Bộ sinh trang sẽ cảnh báo nếu gần vượt.

## Sửa nội dung

- Tên và dòng giới thiệu: `name`, `tagline` trong `site.config.json`.
- Chữ ở các trang công cụ và trang Privacy, Terms: `scripts/content.mjs`.
- Bài viết: `content/posts/` (xem mục "Viết bài").
- Lời giải (sao Tử Vi, 64 quẻ, Tarot, con giáp...): các tệp trong `src/data/`. Sau khi sửa `src/`, cần chạy `node scripts/build.mjs` (cần `npm install`) để dựng lại `assets/app.js`, `assets/cal.js` và `scripts/lib.mjs`.

## Giấy phép

Các thư viện tính toán dùng giấy phép MIT, phông chữ dùng giấy phép SIL OFL. Phông chữ tiêu đề là Lora, đổi tên nội bộ thành "Almanac Serif" (khách không thấy tên này). Toàn văn nằm trong `THIRD-PARTY-LICENSES.md`, được đăng lên web thành `THIRD-PARTY-LICENSES.txt` và có liên kết "Open-source licenses" ở chân trang. Trang I Ching ghi nguồn bộ dữ liệu CC BY 4.0 như giấy phép yêu cầu. Không xóa các phần này.
