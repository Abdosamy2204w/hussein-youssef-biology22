# حسين يوسف – منصة الأحياء

مشروع منصة تعليمية عربية للمرحلة الثانوية، يجري تطويره باستخدام **Next.js + React + TypeScript** مع **Supabase (PostgreSQL/Auth)**.

## التقنيات
- Next.js App Router و React.
- TypeScript بوضع strict.
- CSS responsive وواجهة RTL عربية.
- Supabase JS و @supabase/ssr للاتصال الآمن من التطبيق.
- PostgreSQL / SQL لبيانات الطلاب والكورسات والاختبارات.

## التشغيل محلياً
1. ثبّت Node.js إصدار LTS.
2. نفّذ `npm install`.
3. انسخ `.env.example` إلى `.env.local` وأدخل بيانات مشروع Supabase العامة.
4. نفّذ `npm run dev` وافتح `http://localhost:3000`.

## متغيرات البيئة
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (يمكن استخدام Publishable Key الخاص بالمشروع).

لا تضع أبداً `service_role` أو أي Secret key داخل متغير يبدأ بـ `NEXT_PUBLIC_` أو في GitHub.

## Supabase
- Project ref: `oysgrlvkhycrnynoulpk`
- Dashboard: https://supabase.com/dashboard/project/oysgrlvkhycrnynoulpk

## حالة التنفيذ
- تم تجهيز هيكل Next.js وTypeScript.
- تم إنشاء الصفحة الرئيسية العربية المتجاوبة.
- تم تجهيز عميل Supabase للمتصفح وملف مثال لمتغيرات البيئة.
- لم يتم بعد توصيل كل شاشات تسجيل الدخول والكورسات والاختبارات بلوحة البيانات، ولم يتم التحقق من اكتمال مخطط قاعدة البيانات أو اختباره من مستخدم طالب ومدرس.
- لا توجد فيديوهات أو أسئلة أو واجبات فعلية مضافة حتى الآن.

## النشر على Vercel
استورد هذا المستودع إلى Vercel، واختر Next.js، ثم أضف متغيرات البيئة المذكورة أعلاه قبل النشر. ستُبنى نسخة الإنتاج باستخدام `npm run build`.
