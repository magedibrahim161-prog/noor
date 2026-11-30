# نور Noor

تطبيق إسلامي مجاني للأندرويد، بدون إعلانات وبدون حسابات: القرآن الكريم والتفسير، مواقيت الصلاة والقبلة (حساب محلي بدون إنترنت)، الأذكار، الأربعون النووية، أحاديث البخاري ومسلم برقم الحديث، الرقية الشرعية، اختبارات، وتلاوات تُحمَّل للسماع بدون إنترنت، مسبحة، تنبيه الأذان، آية أو حديث يومي، قصص من القرآن، نشيد مرخّص، مظهر ليلي ونهاري وحجم خط.

Noor is a free Android app (no ads, no account, no tracking): Quran and tafsir, offline prayer times and qibla, adhkar, Nawawi's forty hadith, Bukhari and Muslim hadith with numbers, ruqyah, quizzes, downloadable recitations, tasbih counter, adhan alerts, daily ayah/hadith notification, Quran stories (ayahs + Muyassar tafsir), one freely licensed vocals-only nasheed, light/dark theme and font size.

**Update check:** the app asks GitHub's public releases API for the latest version (on open, and about once a day in the background). No data about you is sent; GitHub sees the IP like any website. Android does not allow silent installs outside the store, so installing an update takes one tap. Can be turned off in Settings.

**Download / تحميل:** https://github.com/magedibrahim161-prog/noor/releases/latest/download/Noor.apk
**Page / الصفحة:** https://magedibrahim161-prog.github.io/noor/

## Build
Requires JDK 17 and Android SDK build-tools 34. Use your own keystore (never commit it):
```
KS=/path/to/your.jks KS_ALIAS=alias KS_PASS=password ./build.sh
```
The app is a WebView app: web assets in `assets/`, one Java activity in `src/`.

## Credits
- Maker: ماجد ابراهيم (Maged Ibrahim)
- Recitations: [mp3quran.net](https://www.mp3quran.net)
- Background photos (cropped, recoloured), from Wikimedia Commons:
  - "Kaaba, Never still" by omar_chatriwala, CC BY 2.0: https://commons.wikimedia.org/wiki/File:Kaaba,_Never_still.jpg
  - "الكعبة المشرفة ليلاً" by M sh شراونة محمد, CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:%D8%A7%D9%84%D9%83%D8%B9%D8%A8%D8%A9_%D8%A7%D9%84%D9%85%D8%B4%D8%B1%D9%81%D8%A9_%D9%84%D9%8A%D9%84%D8%A7%D9%8B.jpg
- Adhan sound: "Adhan.ogg" by Aishatu98, CC0: https://commons.wikimedia.org/wiki/File:Adhan.ogg (volume normalised only)
- Nasheed "Alhamdulilah (Vocal Only)" by SyedsLife, CC BY 3.0: https://commons.wikimedia.org/wiki/File:Jawad_Syed_-_Alhamdulilah_(Vocal_Only_Nasheed).flac (converted to MP3)
- Stories: ayahs are taken from the bundled Quran text, with the bundled Al-Muyassar tafsir; no outside narration.
- Quran and hadith text from verified open data sets (see the in-app About screen).

## License
No source licence has been chosen yet. Photos keep their own licences above.
