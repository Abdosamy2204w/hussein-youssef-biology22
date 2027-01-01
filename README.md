# حسين يوسف – منصة الأحياء

منصة تعليمية عربية للمرحلة الثانوية باستخدام **Next.js + React + TypeScript** و **Supabase PostgreSQL/Auth**.

## التقنيات
- Next.js App Router وReact.
- TypeScript بوضع strict.
- CSS responsive وواجهة RTL عربية.
- Supabase JS وعميل المتصفح عبر `@supabase/ssr`.
- PostgreSQL مع Row Level Security.

## الصفحات الموجودة
- `/` الصفحة الرئيسية.
- `/login` تسجيل الدخول وإنشاء حساب طالب.
- `/courses` الكورسات والدروس المنشورة للصف.
- `/assignments` عرض الواجبات وإرسال إجابات الطلاب.
- `/quizzes` عرض الاختبارات المنشورة.
- `/teacher` صفحة مدرس محمية بدور المستخدم، وبها إنشاء كورس كمسودة.

## تشغيل محلي
1. ثبّت Node.js 22 أو إصدار LTS حديث.
2. نفّذ `npm install`.
3. انسخ `.env.example` إلى `.env.local` وأدخل بيانات Supabase العامة.
4. نفّذ `npm run dev` وافتح `http://localhost:3000`.

## متغيرات البيئة
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (يمكن وضع Publishable Key هنا).

لا تضع أبداً `service_role` أو Secret key في المتصفح أو GitHub.

## Supabase
- Project ref: `oysgrlvkhycrnynoulpk`
- Dashboard: https://supabase.com/dashboard/project/oysgrlvkhycrnynoulpk
- الجداول الأساسية: profiles, courses, lessons, assignments, submissions, quizzes, quiz_questions, quiz_answer_key, quiz_attempts, quiz_answers.
- تم التحقق من وجود الجداول وسياسات RLS.
- تم سحب كل صلاحيات الجداول من دور `anon` (تم التحقق أن عدد المنح المتبقية صفر).
- تم تقييد تحديث ملف الطالب بحيث يستطيع المستخدم تحديث الاسم والصف فقط، وليس الدور.

## تفعيل أول مسؤول
أنشئ حسابك من الموقع أولاً، ثم افتح Supabase SQL Editor ونفّذ الاستعلام بعد استبدال البريد:
```sql
update public.profiles p
set role = 'admin'
from auth.users u
where u.id = p.id
  and lower(u.email) = lower('YOUR_LOGIN_EMAIL');
```
لا تمنح دور admin إلا لحساب موثوق تملكه. سجّل الخروج ثم الدخول مرة أخرى.

## حالة التنفيذ وحدودها
- تم رفع هيكل Next.js وTypeScript والصفحات المذكورة.
- تسجيل الحساب/الدخول مربوط بـ Supabase Auth.
- الكورسات والدروس والواجبات متصلة بجداول Supabase.
- صفحة الاختبارات تعرض الاختبارات المنشورة فقط؛ تنفيذ جلسة الامتحان والتصحيح داخل الواجهة ما زال مطلوباً.
- لوحة المدرس حالياً تنشئ كورسات كمسودات فقط؛ محررات الدروس والاختبارات والواجبات تحتاج استكمالاً.
- لا توجد فيديوهات أو أسئلة أو واجبات فعلية مضافة.
- تم إعداد GitHub Actions لفحص بناء الإنتاج؛ راجع تبويب Actions لنتيجة آخر تشغيل.
- لم يتم نشر الموقع على Vercel بعد، ولم يتم اختبار تسجيل طالب فعلياً من المتصفح.

## النشر على Vercel
استورد هذا المستودع إلى Vercel، اختر Next.js، ثم أضف متغيرات البيئة المذكورة أعلاه. بعد النشر، أضف رابط النشر في Supabase Authentication → URL Configuration.
