# دژبان — نسخه‌ی دسکتاپ ویندوز

نسخه‌ی ویندوزی بازی «دژبان» با Electron. کل بازی یک فایل خودکفا است
(`dist/dezhban.html` — خروجی `npm run build` پوشه‌ی `../dezhban`) که توسط
سرور محلیِ فقط-loopback سرو و در پنجره‌ی بازی نمایش داده می‌شود.

## ساخت نصب‌کننده‌ی ویندوزی (روی لینوکس هم کار می‌کند — بدون wine)

یک دستور، هر سه مرحله: باندل بازی → win-unpacked با جاگذاری آیکون/ورژن (resedit)
→ کامپایل NSIS با makensis بومی لینوکس:

```bash
./build-installer.sh        # خروجی: release/Dezhban-Setup-<version>.exe
```

اگر makensis سیستم ندارید، بسته‌ی Debian «nsis» را در یک پیشوند محلی باز کنید
و مسیرش را با NSIS_ROOT بدهید (جزئیات داخل اسکریپت). step 2 و 3 به‌تفکیک:

```bash
# 1+2) باندل بازی و win-unpacked
cd ../dezhban && npm install && npm run build && cd ../desktop
cp ../dezhban/dezhban.html dist/dezhban.html
npx electron-builder --win --dir      # patch-icon.js آیکون و ورژن را داخل exe جا می‌گذارد

# 3) نصب‌کننده با makensis بومی (بدون wine — electron-builder برای NSIS wine می‌خواهد)
NSISDIR=/path/to/nsis makensis -V2 nsis/dezhban.nsi
```

## تست دود (بدون GPU، داخل کانتینر)

```bash
DZH_SMOKE=1 DISPLAY=:99 electron .    # SMOKE_OK console_errors=0 یعنی پاس
```

مود smoke فلگ‌های نرم‌افزاری WebGL (SwiftShader) و no-sandbox را فقط برای
CI فعال می‌کند؛ روی سیستم بازیکن واقعی هیچ‌کدام اعمال نمی‌شود.

## پارامترهای بوت بازی

- بدون پارامتر → دنیای پیش‌فرض (هفت‌تاش)
- `?world=arda` → قاره‌ی آرادا (آیتم منوی «دنیای آرادا (قاره)» با Ctrl+Shift+A)
- `?nohero=1` و `?off=dialog,cinema` → برای تست خودکار

## نکته‌ها

- میان‌بر دسکتاپ و Start Menu خودکار ساخته می‌شود؛ نصب برای کاربر فعلی، بدون نیاز به Administrator.
- نصب‌کننده امضای دیجیتال ندارد؛ در SmartScreen ویندوز: «More info → Run anyway».
- حذف کامل از طریق Add/Remove Programs.
