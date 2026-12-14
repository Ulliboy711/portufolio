# Ulliboy Botirov · Portfolio V2

React, TypeScript va Vite asosida tayyorlangan uch tilli portfolio. Asosiy til o‘zbekcha. Inglizcha va ruscha variantlar menyudan tanlanadi.

<img src="docs/desktop.jpg" width="72%" alt="Kompyuterda bosh sahifa"> <img src="docs/mobile.jpg" width="21%" alt="Telefonda bosh sahifa">

## Lokal ishga tushirish

Node.js 24 bilan tekshirilgan.

```sh
npm ci
npm test
npm run build
npm run dev
```

- / — loyihalar, narxlar, tajriba, yutuqlar va aloqa
- /projects/kafolat-luxe — alohida loyiha sahifasi
- /playground — tez yozish mashqi
- /admin — kontent tahriri, qoralama, oldindan ko‘rish, e’lon qilish, statistika va buyurtmalar

Supabase sozlanmasa sayt src/data.ts ma’lumotlarini ko‘rsatadi. Buyurtma tugmasi matnni Telegramda ochadi. Xabarni mijoz yuboradi. Demo admin panel faqat brauzerda qoralama saqlaydi. Demo orqali jonli sahifani o‘zgartirib bo‘lmaydi.

## Supabase ulash

1. Alohida loyiha tanlang. supabase/migrations/202612140001_portfolio.sql faylini bir marta SQL Editor orqali bajaring.
2. Authentication orqali egasining foydalanuvchisini yarating. Ochiq ro‘yxatdan o‘tishni o‘chiring. Faqat egasining Auth UUID qiymatini quyidagi so‘rovga qo‘ying.

```sql
insert into public.owners (id) values ('ADMIN_AUTH_UUID');
```

3. .env.example nusxasini .env.local deb saqlang. VITE_SUPABASE_URL va VITE_SUPABASE_PUBLISHABLE_KEY qiymatlarini kiriting. Xuddi shu ikki qiymatni saytning build muhitiga ham yozing. Server kalitlarini VITE_ bilan boshlanuvchi o‘zgaruvchilarga kiritmang.
4. Edge Function secrets bo‘limida SITE_ORIGIN ni saytning to‘liq origin manziliga sozlang. Oxiriga / qo‘ymang. RATE_SALT uchun tasodifiy maxfiy qiymat tanlang. Bildirishnoma kerak bo‘lsa TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID qo‘shing. Botga avval /start yuborilgan bo‘lishi kerak.
5. Supabase CLI orqali loyiha bilan bog‘lanib, funksiyani joylang.

```sh
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy intake
```

6. /admin orqali kirib, profilni tekshiring va birinchi marta “Nashr qilish” tugmasini bosing. Profil bo‘limidan TOTP ulash mumkin. Qoralama barcha bo‘limlarni birga saqlaydi. Media fayllari ochiq bo‘ladi. Maxfiy hujjat yuklamang.

Buyurtma bazada saqlangach, Telegramga yuborish urinishi bajariladi. Bildirishnoma yetib bormasa ham buyurtma panelda qoladi. Hisoblagichlar sahifa ochilishlarini sanaydi, noyob odamlarni aniqlamaydi. Narx va izohlar mijoz yuborgan so‘rov hisoblanadi. Yakuniy kelishuvni alohida tasdiqlang.

## Cloudflare Workers

Build buyrug‘i npm run build. Tayyor katalog dist. Wrangler konfiguratsiyasi yangi ulliboy-portfolio-v2 nomidan foydalanadi. Alohida test manzilida loyiha sahifasini yangilash, egasi bilan kirish, qoralama va nashr, sinov buyurtmasi va Telegram xabarini tekshiring. Keyin asosiy domenni ulang.

## Kontent

Eski portfoliodan portret va olti loyiha tavsifi ko‘chirildi. Muqovalar eski saytda ishlatilgan Unsplash suratlari. Haqiqiy skrinshot, demo va kod havolalari, mijoz ruxsati bilan fikrlar, sertifikat va CV ni paneldan qo‘shish mumkin. Tarjimalar UZ|EN|RU ko‘rinishida kiritiladi.

Kalkulyatorning dastlabki koeffitsiyentlari har qo‘shimcha sahifa uchun 8%, qo‘shimcha til uchun 20%, tanlangan integratsiya uchun 25%. Ular asosiy narxga nisbatan qo‘shiladi. Narxi 0 bo‘lgan xizmatlar kelishuv asosida. Koeffitsiyentlar src/data.ts ichidagi estimate funksiyasida.
