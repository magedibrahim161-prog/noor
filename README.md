# نور Noor

تطبيق إسلامي مجاني للأندرويد، بدون إعلانات وبدون حسابات: القرآن الكريم والتفسير، مواقيت الصلاة والقبلة (حساب محلي بدون إنترنت)، الأذكار، الأربعون النووية، أحاديث البخاري ومسلم برقم الحديث، الرقية الشرعية، اختبارات، وتلاوات تُحمَّل للسماع بدون إنترنت، مسبحة، تنبيه الأذان، آية أو حديث يومي، قصص من القرآن، نشيد مرخّص، مظهر ليلي ونهاري وحجم خط.

Noor is a free Android app (no ads, no account, no tracking): Quran and tafsir, offline prayer times and qibla, adhkar, Nawawi's forty hadith, Bukhari and Muslim hadith with numbers, ruqyah, quizzes, downloadable recitations, tasbih counter, adhan alerts, daily ayah/hadith notification, Quran stories (ayahs + Muyassar tafsir), light/dark theme and font size.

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
- Adhan sound: "Beautiful adhan.ogg" by Adam-synagda, CC0: https://commons.wikimedia.org/wiki/File:Beautiful_adhan.ogg (unmodified)
- Stories: ayahs are taken from the bundled Quran text, with the bundled Al-Muyassar tafsir; no outside narration.
- Quran and hadith text from verified open data sets (see the in-app About screen).

## License
No source licence has been chosen yet. Photos keep their own licences above.


## v11: optional leaderboard and local tools

30 mixed quiz stages, 10 questions each (4 Quran, 3 hadith, 3 tafsir). Pass with 7/10. Difficulty is a heuristic based on question type and text length, not a calibrated assessment. Best-score improvements earn ranking points; replaying the same result does not. Questions come from bundled texts. After a small pool is exhausted, a question can repeat.

Leaderboard is opt-in, display name only, no email or phone. Display name, score and highest level are visible to everyone. A random device key identifies the installation; its hash is stored in Cloudflare D1. The server receives the IP and keeps a daily hash for rate limiting; Cloudflare may process operational connection data. Delete your leaderboard record from the app before clearing app data or uninstalling, otherwise the device key is lost. Do not use personal information in a display name. Automatic name filtering and basic reporting are limited, not human moderation. Client-reported scores cannot be made cheat-proof; daily limits reduce abuse only. Free-tier quotas can temporarily stop the service. No advertising or analytics.

Calendar uses the civil/tabular Islamic 30-year calculation, may differ by a day from local moon sighting, and starts dates at local midnight rather than sunset. Not an official Ramadan/Eid announcement. Khatma and daily habit tracker are manual and device-local, never sent to the leaderboard. Clearing app data removes them.

Stories include a continuous Al-Muyassar tafsir reading mode, verbatim with verse references, not newly written narrative or audio narration. A long authenticated narrative library is not included.

Web UI and source-data consistency tested. Native Android notification/alarm delivery still needs real-device testing.


## v12
Removed the English nasheed and its home tile. No replacement Arabic recording has been verified for redistribution. Quran recitations and the adhan are unchanged.

Text-only classical poetry replaces audio: Abu Ishaq al-Ilbiri (d.1068) and poems attributed to al-Shafii (d.820). Original texts are public domain. Source text is unchanged except verse-half grouping. Not Quran or hadith; attributions follow Wikisource, not a claim of manuscript verification.
https://ar.wikisource.org/wiki/تفت_فؤادك_الأيام_فتا
https://ar.wikisource.org/wiki/دع_الأيام_تفعل_ما_تشاء
https://ar.wikisource.org/wiki/ولرب_نازلة_يضيق_لها_الفتى
Author sources: https://ar.wikisource.org/wiki/مؤلف:أبو_إسحاق_الإلبيري and https://ar.wikisource.org/wiki/مؤلف:الإمام_الشافعي


## v13: native adhan playback

The existing 42.1-second CC0 adhan clip now plays through a foreground media-playback service, with Stop in the notification, instead of notification-channel sound. It uses alarm volume and respects silent/vibrate, Do Not Disturb, blocked app notifications and audio-focus interruption. It does not change device volume or bypass DND. It is a short clip, not a complete adhan. Foreground service/media playback and wake-lock permissions support playback with the screen off. Real-device playback/background reliability remains unverified. Battery restrictions or denied notification/alarm permissions can prevent delivery.


## v14: favourites, search, share images, full-screen adhan

- Favourite ayahs and a reading-position marker are stored only on the device (local storage), never sent anywhere.
- One search box covers the bundled Quran, Nawawi forty, Bukhari and Muslim texts, offline.
- Share as image: a card is drawn on the device from the exact bundled Arabic text (ayah or hadith with its reference). Long texts split into numbered cards. Android's share sheet opens only when you tap Share; the image is handed to the chosen app through a temporary read-only permission, no storage permission, no upload.
- Full-screen adhan: at adhan time a screen with the licensed Kaaba night photo and a Stop button appears over the lock screen (Android full-screen-intent). On Android 14+ this permission can be off; Settings shows its status and opens the system page. While the phone is in use, Android may show a heads-up notification instead; if the permission is denied it falls back to the normal notification. Not tested on a real phone.
- Not included: the 99 names of Allah (no verified bundled source), and per-item hadith references for the adhkar (the bundled adhkar text has none).


## v15: the 99 names of Allah

New screen with Allah's name and the 99 names, each with a short meaning, searchable offline. Names and short meanings come from the HUSNA platform open data (https://husna.islamtab.com/data), licensed CC BY 4.0, attribution: HUSNA حُسنى. The list was cross-checked name by name against the Al-Walid ibn Muslim / Al-Tirmidhi list on Arabic Wikipedia (https://ar.wikipedia.org/wiki/أسماء_الله_الحسنى); all 100 entries match, with two spelling variants (المتعال/المتعالي, الرؤوف). The meanings were not re-verified one by one; they were spot-checked for agreement in sense. Scholars (as Arabic Wikipedia notes, citing Ibn Taymiyya) say this particular enumeration is not a text established from the Prophet, so the app says so. Meanings are short glosses, not a full tafsir.


## v16: zakat, qada fasting counter, memorization review

All three work offline; data stays in the app's local storage and is never sent anywhere.
- Zakat calculator: you enter the gold (21k) and silver price per gram yourself, the app fetches no prices. Nisab 85 g of 21k gold (Dar al-Ifta al-Misriyyah: https://www.dar-alifta.org/ar/fatwa/details/18349) or 595 g of silver (Egyptian Ministry of Awqaf: https://awkafonline.gov.eg/content-sections/111/2839); rate 2.5%. It counts all gold/silver entered, so scholarly differences on worn jewellery are not modelled. A helper, not a fatwa. The one-lunar-year condition is a reminder, not tracked.
- Qada counter: you enter how many days you owe; it counts days made up. It does not compute your missed days.
- Memorization review: you add Quran ranges (max 30 ayahs); a simple spaced schedule (1, 3, 7, 14, 30 days) shows due ranges, text from the bundled mushaf, hidden until you reveal. It does not check your recitation.
- Skipped: tasbih statistics (the existing tasbih is unchanged), hijri-date fasting calendar.


## v17: new adhan screen

The full-screen adhan screen is now an original design drawn in HTML/SVG (`assets/adhan.html`): dusk gradient that changes with the prayer, a mosque silhouette with dome, minarets and crescent, a faint geometric pattern, the prayer name in Arabic calligraphic type, the time and the place. No photo is used on it, so no image licence applies to this screen. Stop button unchanged. The screen is loaded in a local WebView, with navigation blocked and no network; only a `stop()` call is exposed to the page. Checked in desktop Chrome renders for all five prayers; not run on a real Android device.


## v18
The adhan screen shows the time with Western digits (e.g. 4:47 م) so it is not confused with the Arabic-Indic digit five, which looks like a zero in the calligraphic font. The time is the device's local time when the screen opens.


## v19: more reliable update check
- The app asks GitHub's releases API for the latest version. If that fails (for example the unauthenticated API rate limit of 60 requests per hour per IP, common on shared mobile networks) it falls back to `docs/version.json` on the project page. Release checklist: update `docs/version.json` with every release.
- The check also runs when you come back to the app (at most once an hour), not only on a cold start.
- The background check is armed once (first run 1 hour later, then twice a day) instead of being pushed back on every app open. It is re-armed after reboot or an app update.
- Settings has a "check now" button and shows the result of the last check, so a failure is visible.
- Updates from before v19 still use the old check; v19 has to be installed by hand once.

## v20: fuller adhan recording

- The adhan is now the 2:34 CC0 recording "Beautiful adhan.ogg" by Adam-synagda (unmodified), replacing the 42-second clip. No Fajr-specific recording with a clear licence was found, so Fajr uses the same adhan.
- A new adhan trigger while the adhan is already playing is ignored, so the recording no longer restarts or overlaps.
- The adhan screen closes with the audio. The licence of the audio is stated in About, this README and the page.

## v21: Quran keeps playing in the background

- Surah playback (Audio library) used to be paused on purpose when the screen locked or the app lost focus. It now continues with the screen off and while moving between app pages, and goes on to the next surah.
- A foreground media service (with a CPU wake lock and Wi-Fi lock only while playing) keeps the process alive and shows a notification with pause/play and stop buttons.
- Stopping or closing the app from recents stops playback. Not tested on a real phone yet.
