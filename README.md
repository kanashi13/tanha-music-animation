# تنها — پوتک

موزیک‌ویدیوی پیکسلی سایداسکرول (`480×270` با رندر شارپ و بدون محوشدگی) هماهنگ با قطعه‌ی **«تنها»** از پوریا پوتک، شامل ۴۷ سکانس اختصاصی، اینترو و پایان سینمایی با محوشدن تدریجی تا نمایش عنوان پایانی `Putak is dead`.

## ویژگی‌ها

- **۴۷ سکانس اختصاصی** منطبق با فضای هر خط از متن آهنگ (بدون لوپ تکراری)
- **طراحی پیکسلی اتمسفریک** با ۷ پالت رنگی، سایه‌زنی و نورپردازی دایتر (Bayer 4×4)، انعکاس روی زمین خیس، باران، برف، دود، جرقه و واکنش زنده به بیس موسیقی
- **جزئیات چهره در کلوزآپ‌های روبه‌رو** شامل تتوی چشم سوم بین دو ابرو (سکانس‌های ۴ و ۲۹)
- **زیرنویس فارسی با فونت گوتیک** (`Blaka` با پشتیبان `Aref Ruqaa`) و هاله سرخ تیره
- **نوار کنترل ساده** برای پخش/توقف، اسکرول زمان، نمایش زمان و قطع/وصل صدا (در سیاهی پایانی به‌طور خودکار محو می‌شود)
- **خروجی ویدیوی MP4** فریم‌به‌فریم و کاملاً سینک با فایل صوتی از طریق GitHub Actions یا به‌صورت محلی

## اجرای محلی

پیش‌نیاز: **Node.js 20+**

```bash
npm install
npm run dev
```

برنامه روی `http://localhost:3000` در دسترس خواهد بود.

### اسکریپت‌های اصلی

| دستور | توضیح |
| --- | --- |
| `npm run dev` | اجرای سرور توسعه روی پورت ۳۰۰۰ |
| `npm run build` | ساخت خروجی نهایی در پوشه‌ی `dist/` |
| `npm run preview` | پیش‌نمایش نسخه‌ی ساخته‌شده |
| `npm run lint` | بررسی تایپ‌های TypeScript |
| `npm run clean` | پاک کردن پوشه‌ی `dist/` |

## کلیدهای میانبر

| کلید | عملکرد |
| --- | --- |
| `Space` یا کلیک روی صفحه | پخش / توقف |
| `→` / `←` | جلو یا عقب رفتن ۵ ثانیه |
| `R` | بازگشت به ابتدای ویدیو |

## خروجی ویدیوی MP4 از GitHub Actions

1. پروژه را به مخزن گیت‌هاب خود پوش کنید.
2. وارد تب **Actions** شوید و workflow با نام **Export Music Video** را انتخاب کنید.
3. روی **Run workflow** بزنید و تنظیمات دلخواه را انتخاب کنید:
   - **resolution**: `1920x1080` یا `1280x720`
   - **fps**: `30` یا `60`
   - **quality**: `high` یا `medium`
4. پس از پایان رندر، فایل `tanha-putak.mp4` را از بخش **Artifacts** دانلود کنید.

### رندر محلی MP4 (اختیاری)

در صورت نصب بودن `ffmpeg` و `playwright` (همراه با مرورگر Chromium):

```bash
npm run build
VIDEO_WIDTH=1920 VIDEO_HEIGHT=1080 VIDEO_FPS=30 VIDEO_CRF=18 node scripts/export-video.mjs
```

خروجی در مسیر `output/tanha-putak.mp4` ذخیره می‌شود.

## ساختار پروژه

```text
.
├── .github/workflows/
│   └── export-video.yml
├── public/audio/
│   └── tanha.mp3
├── scripts/
│   └── export-video.mjs
├── src/
│   ├── components/
│   │   └── SimpleControlBar.tsx
│   ├── engine/
│   │   ├── audioEngine.ts
│   │   └── timeline.ts
│   ├── pixel/
│   │   ├── pixelEngine.ts
│   │   ├── pixelPalette.ts
│   │   ├── sceneDirectors.ts
│   │   └── spriteRenderer.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
