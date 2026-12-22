<!-- logo -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/about/logo-dark.svg">
    <img src="docs/about/logo.svg" height="84" alt="Soor">
  </picture>
</p>
<!-- /logo -->

# Soor

Soor is the Arabic word for a town wall. The app scans a home network the way a tester would. It finds the devices on the network, reads the ports each one leaves open, tells what is exposed to the internet from what is safe inside, and ranks what it found by severity with a fix for each finding, in Arabic and English. It runs inside the phone, with no account and no server, and it collects no data.

- Site, with a scan of a made-up home to try: [soor.3li.info](https://soor.3li.info)
- iPhone: [on the App Store](https://apps.apple.com/kw/app/id6815804211)
- Android: in closed testing on Google Play, [how to join](https://soor.3li.info/#get)

<p>
  <img src="docs/assets/screens/results-en.webp" width="280" alt="The result of a scan: a breach in the wall, and the findings ranked by severity">
  <img src="docs/assets/screens/detail-en.webp" width="280" alt="One finding: a camera exposed to the internet with a factory password, what it means and how to fix it">
</p>

## What it finds

- **Exposed cameras.** A camera still on its factory password whose port the router forwards to the internet, which is the case that shows up on public scanning engines.
- **Risky ports.** Remote control, the debug port on Android boxes, file shares with no password, Telnet.
- **Router settings.** UPnP, which opens ports to the internet without the owner knowing, and an admin panel with no encryption.
- **New devices.** A device seen on the network for the first time.

## Cameras and the factory password

A camera appears on public scanning engines for two linked reasons: the router forwarded its port to the internet, and it is still on its factory password. Soor finds both from inside the network.

It never tries a password on any camera, because that would make it an attack tool. It reads the router's UPnP table to see whether the camera's port is open to the internet, it identifies the camera model and warns that it ships with publicly known login details, and it reads the login page when the camera announces that it has no password or serves the stream without authentication. The list of factory credentials is there to warn owners to change them, not to be used.

## Privacy

Soor runs entirely on the device and carries its knowledge with it. It only connects to addresses inside the home network: a rule in its code refuses any other address before connecting, and the rule is tested on every build.

On Android the app holds the `INTERNET` permission, because the system requires it for any network connection, even to a device in the same room. What keeps it inside the home is `LocalOnly`: every connection passes through it before it is made, it refuses anything but private addresses, and it never resolves a hostname. `LocalOnlyTest` fails the build if a connection in the scanner skips it, and CI fails if the app asks for a permission beyond the two it needs.

## How it is built

One repository holds the engine and both apps. The engine is a single file without dependencies in `docs/engine`, ported to Swift and Kotlin. All three are run against the same cases in `tests/vectors.json` and must reach the same verdict. The knowledge base is JSON in `docs/data`: ports and services, camera fingerprints, and the fix for each, in both languages.

```
docs/engine/     soor.js (analysis), report.js (wording in Arabic and English)
docs/data/       services.json, cameras.json
docs/            the site served at soor.3li.info
tests/           the shared cases and the Node runner
ios/Soor/        the iPhone app (SwiftUI)
ios/SoorEngine/  the engine as a Swift package, tested on the shared cases
android/         the Android app (Kotlin)
tools/           check-sync.sh, which fails when a copy of the engine or its data differs
```

Both apps scan for real: they find the phone's subnet, look for live hosts, check common service ports, read the banners the services volunteer, and read the router's table of forwarded ports.

## Tests

```sh
npm test                  # the engine on the shared cases, and the knowledge base
bash tools/check-sync.sh  # every copy of the engine and its data is the same
```

## Android release

A release bundle is signed with the upload key, which never enters the repository. The build reads it from the environment:

```sh
export SOOR_KEYSTORE=/path/to/soor-upload.keystore
export SOOR_KEY_ALIAS=soor-upload
export SOOR_KEYSTORE_PASSWORD=...
cd android && ./gradlew :app:bundleRelease
```

The first upload of a new app to Google Play is done by hand in the Play Console, because the package name only exists once a first build is uploaded. Store texts and graphics are in `play/`.

## Limits

Soor is a defensive tool for your own network, or one you are responsible for. It scans only the network the phone is on, stays inside its private addresses, tries no passwords and exploits nothing. A clean result means that it found nothing, not that the network has no weakness.

<div dir="rtl">

## سور بالعربية

سور تطبيق يفحص شبكة بيتك كما يفحصها المختص باختبار الاختراق، فيجد كل جهاز متصل بها ويقرأ منافذه المفتوحة، ويفرق بين ما هو مكشوف للإنترنت وما هو آمن داخل البيت، ثم يرتب ما وجده بحسب خطورته ومع كل ملاحظة طريقة إصلاحها، ويعمل داخل الهاتف بلا حساب ولا خادم ولا يجمع أي بيانات.

لا يجرب سور كلمة مرور على أي كاميرا لأن ذلك يجعله أداة هجوم، بل يقرأ جدول UPnP في الراوتر ليعرف هل منفذها مفتوح للإنترنت، ويعرف طرازها فينبه إلى أنه يباع ببيانات دخول معروفة للعامة، ويقرأ صفحة دخولها إن أعلنت أنها بلا كلمة مرور.

ولا يتصل إلا بعناوين داخل شبكة البيت، لأن في شيفرته قاعدة ترفض أي عنوان خارجها قبل الاتصال به، وتختبر هذه القاعدة آليا مع كل بناء.

</div>

<!-- about -->
## The author and the book

<a href="https://cyberingulf.3li.info/"><img src="docs/about/books-en.webp" width="360" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

Soor is by [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait who leads security architecture at one of the largest financial institutions in the country and chairs cybersecurity risk committees in the financial sector in Kuwait and the Arabian Gulf.

Its information is used to update his textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/). The knowledge base of the app grows with each camera make or port that is added, and the next edition of the book takes its examples of home networks from it. It adds:

- A home of seven devices, and how one forwarded port on the router puts its door camera on the internet (chapter 8, Network and Cloud Security, Residency and Sovereignty)
- The services a home scan looks for, such as Telnet and UPnP, with what each one means and how to turn it off (chapter 8, Network and Cloud Security, Residency and Sovereignty)
- Camera makes sold with known login details, and how a scan recognises them without trying a password (chapter 15, Telecommunications and Digital Infrastructure)
- An exercise for a family: scan the home network and fix what turns up, with every finding in plain words (chapter 21, People, Culture and Workforce)

The [About page](https://soor.3li.info/about/en/) shows where each of these lands in the book.

<br clear="both">

<div dir="rtl">

## عن الأداة والكتاب

<a href="https://gulfcyber.3li.info/"><img src="docs/about/books-ar.webp" width="360" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

تطبيق يفحص شبكة البيت، فيجد أجهزتها ويقرأ منافذها المفتوحة ويبين ما هو مكشوف منها للإنترنت، ويشرح بالعربية والإنجليزية كيف تعالج كل ملاحظة.

الأداة من إعداد [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات يقود هندسة الأمن في إحدى كبرى المؤسسات المالية في الكويت، ويرأس لجانا لمخاطر الأمن السيبراني في القطاع المالي في الكويت والخليج العربي.

تستخدم معلومات الأداة في تحديث كتابه [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/).

تتسع قاعدة معرفة التطبيق مع كل طراز كاميرا أو منفذ جديد، ومنها تأخذ الطبعة التالية من الكتاب أمثلتها عن شبكة البيت.

- مثال بيت فيه سبعة أجهزة، يبين كيف تصل كاميرا المدخل إلى الإنترنت من منفذ ممرر في الراوتر (الفصل 7، أمن الشبكات)
- الخدمات التي يبحث عنها الفحص مثل Telnet وUPnP، وما يعنيه ترك كل خدمة منها تعمل وكيف توقف (الفصل 7، أمن الشبكات)
- طرز الكاميرات التي تباع ببيانات دخول معروفة، وكيف يعرفها الفحص دون أن يجرب كلمة مرور (الفصل 12، أمن الأنظمة الصناعية وإنترنت الأشياء)
- تمرين للأسرة تفحص فيه شبكة بيتها وتصلح ما يظهر، وكل ملاحظة فيه بكلام يفهمه غير المختص (الفصل 17، العنصر البشري والتوعية الأمنية)

في [صفحة عن الأداة](https://soor.3li.info/about/) موضع كل إضافة من فصول الكتاب.

<br clear="both">

</div>
<!-- /about -->

## Licence

MIT. See [LICENSE](LICENSE).
