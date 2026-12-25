AVTOZIYO OFFLINE NUSXA
========================

Bu papkada test.xuss.uz saytining to'liq offline nusxasi joylashgan.
Internetga ulanish shart emas - barcha savollar, javoblar va rasmlar
shu papkaning ichida.

**Yangi funksiya:** AvtoZiyo nomi va Lotin/Kiril alifbo aloshuvi

Sayt nomi "AvtoZiyo" deb nomlangan. Sahifalarda pastda lang-switch
tugmalari orqali Lotin ("Lotin") va Kirill ("Кирилл") alifbolarina
o'tkazish mumkin. Barcha UI matnlari va 1351 ta savol/avval dynamic
tarjimasidan o'tkaziladi - `data.js` fayli o'zgarmaydi.

ISHGA TUSHIRISH:
- "Ishga tushirish.bat" faylini ikki marta boting (yoki)
- "index.html" faylini istalgan brauzerda oching (Chrome, Edge, Firefox).

KIRISH VA REJIMLAR:

Asosiy sahifa (index.html) — LOGIN VA PAROL bilan kirish:
- TALABA: testlarni yechish, natijalarni kuzatish, xatolar ustida
  ishlash. Barcha natijalar shu profilga yoziladi.
- USTOZ: talabalar nazorati — har bir talabaning tayyorlik darajasi,
  qaysi testni qachon va necha foiz bajargani, o'rtacha natijasi.
- Yangi talaba "Ro'yxatdan o'tish" orqali profil yaratishi mumkin.

Boshlang'ich hisoblar:
- Talaba: login "talaba1", parol "1234"
- Ustoz: login "ustoz", parol "ustoz123"

ADMIN PANEL (alohida sahifa — login/parolsiz ochiladi):
- Oflayn: papkadagi "admin.html" faylini ikki marta bosing
  (yoki "admin/index.html").
- Onlayn/hostingda: sayt manzilidan keyin "/admin" yozing
  (masalan: https://sayt.uz/admin). "admin/" papkasi avtomatik
  "admin.html" ga yo'naltiradi.
- Admin panelda: Foydalanuvchilar jadvali (telefon, rol, VIP,
  urinishlar, o'rtacha %, oxirgi faollik), "Yangi foydalanuvchi",
  "Yangi ustoz" va "Yangi administrator" qo'shish, tahrirlash, Bloklash/Blokdan
  chiqarish, VIP+15, VIP+30, VIP✕, o'chirish; Natijalar bo'limi;
  Sozlamalar (JSON eksport/import, natijalarni tozalash).
- Bloklangan foydalanuvchi asosiy saytga login/parol bilan kira olmaydi.
- Admin panel va asosiy sayt bitta brauzerdagi bir xil localStorage
  bilan ishlaydi — o'zgarishlar darhol ko'rinadi.

IMKONIYATLAR:
- Mavzular (47 mavzu, 1351 savol)
- 10 talik testlar (136 shablon, 1351 savol)
- 20 talik testlar (68 shablon, 1351 savol)

Barcha bo'limlar bitta 1351 savollik bazadan foydalanadi: savollar
mavzular, 10 talik va 20 talik shablonlar bo'yicha taqsimlangan.
Savollar 1 dan 1351 gacha ketma-ket raqamlangan: 1-bilet 1-10,
2-bilet 11-20, ..., 136-bilet esa 1351-savol.

- Imtihon: 20 ta tasodifiy savol, 25 daqiqa, 18+ to'g'ri javob bilan o'tiladi
- Savollar bo'yicha qidiruv (1351 savol ichidan) - qidiruv ikki alifboda
  ishlaydi: Lotin yoki Kiril so'z yozib, avtomatik tarjimaya ega natijalar
  ko'rsatiladi.
- Xato savollar ustida ishlash
- Natijalar tarixi va mavzular bo'yicha progress

Jami: 1351 ta savol, 800 tasi rasmli (800 ta rasm fayli).

Ma'lumot qayerda saqlanadi:
- Barcha profillar, natijalar tarixi, progress, xato savollar,
  savollarning mavzular orasidagi o'tkazmalari va nusxalari shu
  brauzerning localStorage xotirasida saqlanadi (kalit:
  avtoimtihon_offline_profiles_v1). data.js fayli o'zgartirilmaydi.
- Sayt to'liq offline ishlaydi, server talab qilinmaydi.
- Boshqa kompyuterga ko'chirish yoki zaxira uchun Admin > Sozlamalar >
  "Eksport qilish" / "Import qilish" dan foydalaning.
- Brauzer ma'lumotlarini tozalsangiz, profillar va natijalar ham
  o'chib ketadi.

**Ta'minot noti:**
So'nggi izohlar va eksport tugmalari admin rejimida "АвтоЗиё" nomli
JSON faylni (avtoziyo-natijalar-yyyy-mm-dd.json) fasl oladi. Shu fayl
boshqa kompyuterga ko'chirish yoki zaxira olish uchun ishlatilishi
mumkin. LocalStorage kalitlari o'zgarmasligi sababli mavjud
profillar va natijalar saqlanib qoladi.