# تشغيل الحسابات، خطوة خطوة

الحسابات مغلقة الآن. اتبع الخطوات بالترتيب، من الهاتف أو الكمبيوتر.
لا ترسل كلمة سر أو مفتاحاً سرياً (Secret) في رسالة لأي شخص، ولا لي.

**اليوم الأول: الجزء 1 فقط. الدخول بحساب Google يكفي لفتح الحسابات.**

جاهز من قبل: المشروع على خادم في فرانكفورت، والجداول وحمايتها.

---

# الجزء 1: لازم في اليوم الأول (Google)

### الخطوة 1: عنوان الموقع
1. افتح: https://supabase.com/dashboard/project/wmitnyroiedkgcmgflpp/auth/url-configuration
2. في **Site URL** اكتب:
   `https://altariq.nl/`
3. في **Redirect URLs** أضف هذه الثلاثة، كل واحد وحده:
   - `https://altariq.nl/`
   - `https://altariq.nl/madrasa/`
   - `https://altariq.nl/rijbewijs/`
4. اضغط **Save**.

### الخطوة 2: صفحة Google
1. افتح: https://console.cloud.google.com/auth/overview
2. أنشئ مشروعاً جديداً. الاسم: `Madrasat Altariq`
3. اضغط **Get started**. اكتب اسم التطبيق وبريدك، واختر **External**.
4. في **Branding** أضف:
   - الصفحة الرئيسية: `https://altariq.nl/`
   - الخصوصية: `https://altariq.nl/privacy.html`
   - الشروط: `https://altariq.nl/terms.html`
   - النطاقات المسموحة (Authorized domains): `altariq.nl` ثم `wmitnyroiedkgcmgflpp.supabase.co`
   - لا ترفع شعاراً الآن: الشعار يحتاج مراجعة من Google.
5. في **Audience** اضغط **Publish app**. بدونها يدخل المجرّبون فقط.

### الخطوة 3: مفتاح Google
1. افتح **Clients** ثم **Create client**.
2. النوع: **Web application**.
3. في **Authorized redirect URIs** الصق:
   `https://wmitnyroiedkgcmgflpp.supabase.co/auth/v1/callback`
4. اضغط **Create**. اترك الصفحة مفتوحة: فيها **Client ID** و**Client secret**.

### الخطوة 4: ضع المفتاح في Supabase
1. افتح: https://supabase.com/dashboard/project/wmitnyroiedkgcmgflpp/auth/providers
2. افتح **Google** وشغّله.
3. الصق **Client ID** و**Client secret** من صفحة Google. اضغط **Save**.
4. في الصفحة نفسها:
   - شغّل **Allow manual linking** (ليربط الشخص طريقتين بحساب واحد).
   - شغّل **Allow new users to sign up**.
   - أوقف **Anonymous sign-ins**.
   - أوقف **Email** الآن. نشغّله في الجزء 3.

### الخطوة 5: أخبر Claude
اكتب له هذه الرسالة، وضع اسمك وبريدك:

> جهّزت Google. افتح الحسابات. المسؤول عن البيانات: (اسمك أو اسم شركتك). بريد التواصل: (بريد يراه الناس).

الاسم والبريد يظهران في صفحة الخصوصية، والقانون يطلب ذلك.
المفتاح **العام** يأخذه Claude من المشروع. لا ترسل أي مفتاح.

### الخطوة 6: جرّب قبل أن تخبر الناس
1. ادخل من هاتفك بحساب Google. يجب أن ترى «تمّ. أنت الآن في حسابك».
2. ادخل بالحساب نفسه من جهاز ثانٍ. يجب أن ترى التقدّم نفسه.
3. من «حسابي»: نزّل بياناتك، ثم اخرج.
4. ادخل بحساب Google آخر، ثم احذفه من «حسابي».

إذا ظهر خطأ `redirect_uri_mismatch` فراجع العنوان في الخطوة 3.

---

# الجزء 2: لاحقاً (Hotmail / Outlook)

1. افتح: https://entra.microsoft.com ثم **App registrations** ثم **New registration**.
2. الاسم: `Madrasat Altariq`. نوع الحسابات: **Personal Microsoft accounts only**.
3. في **Redirect URI** اختر **Web** والصق:
   `https://wmitnyroiedkgcmgflpp.supabase.co/auth/v1/callback`
4. انسخ **Application (client) ID**.
5. من **Certificates & secrets** اضغط **New client secret**، وانسخ خانة **Value**.
6. في صفحة Supabase (الخطوة 4) افتح **Azure** وشغّله، والصق الاثنين.
7. في **Azure Tenant URL** اكتب بالضبط:
   `https://login.microsoftonline.com/consumers`
   لا تكتب `common`: قد يدخل شخص غريب ببريد غير مؤكّد.
8. ضع تذكيراً في هاتفك: هذا المفتاح ينتهي في التاريخ الذي اخترته.
9. اكتب لـ Claude: «جهّزت Microsoft».

---

# الجزء 3: لاحقاً (البريد وكلمة السر)

بريد Supabase الجاهز يرسل إلى فريقك فقط، لا إلى الناس. لذلك تحتاج خدمة إرسال، مثل Resend.

1. افتح حساباً في خدمة الإرسال، وأكّد فيها النطاق `altariq.nl`.
2. افتح: https://supabase.com/dashboard/project/wmitnyroiedkgcmgflpp/auth/smtp
   شغّل **Custom SMTP** والصق بيانات الخدمة. بريد المرسِل مثل `no-reply@altariq.nl`.
3. افتح: https://supabase.com/dashboard/project/wmitnyroiedkgcmgflpp/auth/templates
   في **Confirm signup** وفي **Reset password** احذف كل النص والصق:
   `رمزك في مدرسة الطريق: {{ .Token }}`
   التطبيق يطلب رمزاً، لا رابطاً.
4. في صفحة الطرق (الخطوة 4) افتح **Email** وشغّله، ثم:
   - شغّل **Confirm email**.
   - أقل طول لكلمة السر: `10`.
   - مدة الرمز (OTP expiration): `3600`.
5. لا تشغّل **CAPTCHA**: الموقع لا يعرضها بعد، فيتوقف الدخول بالبريد.
6. اكتب لـ Claude: «جهّزت البريد».

---

# الجزء 4: قريباً، وليس في اليوم الأول
- شغّل الدخول بخطوتين (MFA) على حسابك في Supabase وGoogle.
- وقّع اتفاقية البيانات (DPA) من إعدادات المؤسسة في Supabase.
- اطلب من محامٍ قراءة صفحتَي الشروط والخصوصية.
- Apple: يحتاج اشتراكاً سنوياً مدفوعاً. ليس ضرورياً.

---

# For Claude / developer
- Open: `node supabase/connect.mjs https://wmitnyroiedkgcmgflpp.supabase.co <PUBLIC key> google --name="…" --mail=…`. Later run it again with `google,azure` or `google,azure,email`. `--stats` adds the optional statistics question.
- Close: `node supabase/connect.mjs off`. Same words twice: nothing changes. It refreshes both service workers; no CSP hash changes.
- Then commit, `python3 tools/build-site.py https://altariq.nl out.zip`, upload.
- Region eu-central-1. If the project moves, change "Frankfurt" in `connect-texts.mjs`. `schema.sql` is already in the project; for a new project run it once in the SQL editor.
- Tests: `node supabase/tests/sync.test.cjs`. Payment later: `plan` and `paid_until` are written by `service_role` only.
