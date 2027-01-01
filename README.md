# حسين يوسف – منصة الأحياء

واجهة عربية متجاوبة لمنصة الأحياء، مربوطة بمشروع Supabase.

## ما يعمل حالياً
- إنشاء حساب طالب وتسجيل الدخول بالبريد وكلمة المرور عبر Supabase Auth.
- ملفات الطلاب والصف الدراسي.
- عرض الكورسات والدروس المنشورة.
- لوحة مدرس لإضافة الكورسات والدروس والواجبات والاختبارات وأسئلة الاختيار من متعدد.
- إرسال الواجبات من حساب الطالب.
- حل الاختبارات وحساب النتيجة من قاعدة البيانات دون كشف مفتاح الإجابات للطالب.
- صلاحيات قاعدة البيانات مفعّل عليها Row Level Security.

## مشروع Supabase
- Project ref: `oysgrlvkhycrnynoulpk`
- Project URL: `https://oysgrlvkhycrnynoulpk.supabase.co`
- يستخدم الموقع Publishable key فقط. لا تضع Secret أو service_role key في المتصفح أو GitHub.

## أول مسؤول للمنصة
1. أنشئ حساباً من صفحة الموقع وسجّل الدخول مرة واحدة.
2. افتح Supabase ثم SQL Editor.
3. استبدل البريد التجريبي ببريد حسابك الذي أنشأته، ثم نفّذ:

```sql
update public.profiles p
set role = 'admin'
from auth.users u
where u.id = p.id
  and lower(u.email) = lower('YOUR_LOGIN_EMAIL');
```

4. سجّل الخروج ثم الدخول مرة أخرى. ستظهر لوحة المدرس.
5. لا تمنح دور admin إلا لحساب موثوق تملكه.

## النشر على Vercel
الموقع حالياً ملف HTML ثابت، لذلك لا يحتاج Build command:
1. استورد مستودع `Abdosamy2204w/hussein-youssef-biology22` إلى Vercel.
2. Framework Preset: Other.
3. Root Directory: `./`.
4. اترك Build Command فارغاً وDeploy.
5. بعد النشر، أضف رابط الموقع إلى Supabase Authentication → URL Configuration كـ Site URL وRedirect URL.

## محتوى المنصة
قاعدة البيانات والوظائف الأساسية جاهزة، لكن لا توجد دروس فيديو أو أسئلة أو واجبات فعلية مضافة بعد. يضيفها المدرس من لوحة المدرس بعد تفعيل حسابه كمسؤول.
