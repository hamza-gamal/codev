# CODEV Network — Firebase Setup Guide (دليل ربط Firebase)

This guide connects **CODEV Network** and the **Admin Dashboard** (`/admin/`) to your own free **Firebase** project (works directly on **GitHub Pages** with no server or credit card required).

---

## الخطوات بالعربية (باختصار)

### 1. إنشاء مشروع Firebase مجاني
1. افتح [Firebase Console](https://console.firebase.google.com/) واضغط **Add project** وأنشئ مشروعًا باسم مثل `codev-network`.
2. من القائمة الجانبية اختر **Build → Authentication → Get started**.
3. فعّل طريقة تسجيل الدخول **Email/Password** (بدون تفعيل Email link).
4. من تبويب **Users** اضغط **Add user** وأضف البريد الإلكتروني وكلمة المرور القوية الخاصة بك كمسؤول.
5. **انسخ الـ User UID** الظاهر بجانب حسابك (ستحتاجه في الخطوة 3).

### 2. تفعيل قاعدة البيانات Firestore وقواعد الأمان
1. من القائمة الجانبية اختر **Build → Firestore Database → Create database**.
2. اختر **Start in production mode** واختر أقرب منطقة (Location).
3. افتح تبويب **Rules** داخل Firestore، وامسح القواعد الموجودة، ثم انسخ محتوى ملف [`firestore.rules`](./firestore.rules) بالكامل والصقه واضغط **Publish**.

### 3. تسجيلك كمسؤول (Admin) في قاعدة البيانات
لأمان أعلى، لا يكفي امتلاك حساب Authentication؛ بل يجب تسجيل الـ UID الخاص بك في مجموعة `admins`:
1. افتح تبويب **Data** في Firestore.
2. اضغط **Start collection** وسمّها بالضبط: `admins`.
3. في حقل **Document ID** الصق الـ **User UID** الذي نسخته في الخطوة 1.
4. أضف حقلًا واحدًا:
   - Field: `active`
   - Type: `boolean`
   - Value: `true`
5. اضغط **Save**.

> لا يمكن لأي شخص من المتصفح كتابة أو تعديل مجموعة `admins` لأن قواعد الأمان تمنع ذلك تمامًا (`allow write: if false`).

### 4. إضافة إعدادات تطبيق الويب في الموقع
1. في Firebase Console اذهب إلى **Project Settings (⚙️) → General → Your apps**.
2. اضغط على أيقونة الويب `</>` لتسجيل تطبيق ويب (مثلًا `CODEV Web`).
3. انسخ القيم من `firebaseConfig` وضعها في ملف [`js/firebase-config.js`](./js/firebase-config.js):

```js
export const FIREBASE_CONFIG = {
  apiKey: '...',
  authDomain: '...',
  projectId: '...',
  storageBucket: '...',
  messagingSenderId: '...',
  appId: '...',
};
```

4. (اختياري لكن مستحسن) من **Authentication → Settings → Authorized domains** أضف نطاق GitHub Pages الخاص بك (مثل `hamza-gamal.github.io`) إذا لم يكن مضافًا.
5. ارفع التعديلات إلى GitHub، ثم افتح `/admin/` وسجّل الدخول ببريدك وكلمة مرورك لإضافة فريق CODEV الرسمي ومراجعة طلبات الانضمام!

---

## Architecture & Privacy Summary (English)

| Firestore Collection | Public Access | Admin Access | Purpose |
| --- | --- | --- | --- |
| `members/{id}` | Read ONLY when `isVisible == true` (no private email stored here) | Full CRUD | Public CODEV Network directory (`official_team` / `independent_collaborator`) |
| `member_contacts/{id}` | **Denied** | Full CRUD | Private contact emails for approved members |
| `applications/{id}` | **Create-only** (forced `status == 'pending'`, schema-validated); **Read denied** | Read, approve, reject, delete | Pending / reviewed join requests (strictly private) |
| `contact_requests/{id}` | **Create-only** (forced `status == 'new'`); **Read denied** | Read, mark handled, delete | Messages sent via the essential **Contact** button on member cards |
| `admins/{uid}` | Read own doc only; **Write denied** | Managed via Firebase Console | Authorized admin allowlist |

### Note on Optional Profile Photos
Uploaded profile photos are automatically center-cropped and compressed on the client to lightweight `240×240` WebP/JPEG (~15–30 KB), so optional avatars work completely free on Firebase's **Spark plan** without needing Firebase Storage billing.
