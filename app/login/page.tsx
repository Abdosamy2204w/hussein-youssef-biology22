"use client";

import { FormEvent, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Mode = "login" | "signup";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [school, setSchool] = useState("");
  const [guardianJob, setGuardianJob] = useState("");
  const [governorate, setGovernorate] = useState("السويس");
  const [grade, setGrade] = useState("1");
  const [track, setTrack] = useState("علمي علوم");
  const [religion, setReligion] = useState("التربية الدينية الإسلامية");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") === "signup") setMode("signup");
  }, []);

  function changeMode(next: Mode) {
    setMode(next); setStep(1); setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (mode === "signup" && step === 1) { setStep(2); return; }
    if (mode === "signup" && password !== confirmPassword) {
      setMessage("كلمتا المرور غير متطابقتين."); return;
    }
    if (mode === "signup" && !accepted) {
      setMessage("يرجى الموافقة على الشروط والأحكام للمتابعة."); return;
    }
    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login?confirmed=1`,
            data: {
              full_name: name, grade, student_phone: studentPhone,
              parent_phone: parentPhone, school, guardian_job: guardianJob,
              governorate, track, religion, gender
            }
          }
        });
        if (error) throw error;
        setMessage("تم إرسال طلب إنشاء الحساب. إذا كان تأكيد البريد مفعّلًا، افتح رسالة التأكيد ثم سجّل الدخول.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = "/courses";
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "حصل خطأ، حاول مرة أخرى.");
    } finally { setBusy(false); }
  }

  return (
    <main className="register-page">
      <div className="register-top">
        <a href="/" className="register-back">الرجوع للرئيسية</a>
        <a href="/" className="register-brand"><span className="register-mark">❧</span><span>حسين يوسف للأحياء<small>معًا نحو التفوق والتميز</small></span></a>
      </div>
      <section className="register-card">
        {mode === "signup" && <div className="register-progress">
          <span>{step === 1 ? "60%" : "90%"}</span>
          <div className="progress-track"><i style={{ width: step === 1 ? "60%" : "90%" }} /></div>
          <small>{step === 1 ? "الخطوة الثانية" : "الخطوة الأخيرة"}</small>
        </div>}
        <div className="register-heading">
          <div className="register-logo">🧬 <b>منصة الأحياء</b></div>
          <h1>{mode === "login" ? "تسجيل الدخول" : "طلب إنشاء حساب"}</h1>
          <p>{mode === "login" ? "أدخل بياناتك لمتابعة دروسك وكورساتك." : "أدخل بياناتك بشكل صحيح حتى نتمكن من مراجعة طلبك وتفعيل حسابك."}</p>
          <div className="register-switch">
            {mode === "login" ? <>ليس لديك حساب؟ <button type="button" onClick={() => changeMode("signup")}>إنشاء حساب جديد</button></> : <>يوجد لديك حساب بالفعل؟ <button type="button" onClick={() => changeMode("login")}>ادخل إلى حسابك الآن!</button></>}
          </div>
        </div>

        <form className="register-form" onSubmit={submit}>
          {mode === "signup" && step === 1 && <>
            <div className="register-grid">
              <label>رقم هاتف الطالب<input type="tel" required value={studentPhone} onChange={e=>setStudentPhone(e.target.value)} placeholder="01xxxxxxxxx" /></label>
              <label>رقم هاتف ولي الأمر<input type="tel" required value={parentPhone} onChange={e=>setParentPhone(e.target.value)} placeholder="01xxxxxxxxx" /></label>
              <label>اسم الطالب بالكامل<input required value={name} onChange={e=>setName(e.target.value)} placeholder="الاسم رباعي" /></label>
              <label>اسم المدرسة<input required value={school} onChange={e=>setSchool(e.target.value)} placeholder="اسم المدرسة" /></label>
              <label>مهنة ولي الأمر<input required value={guardianJob} onChange={e=>setGuardianJob(e.target.value)} placeholder="مهنة ولي الأمر" /></label>
              <label>المحافظة<select value={governorate} onChange={e=>setGovernorate(e.target.value)}><option>السويس</option><option>القاهرة</option><option>الجيزة</option><option>الإسماعيلية</option><option>بورسعيد</option><option>جنوب سيناء</option><option>شمال سيناء</option><option>أخرى</option></select></label>
              <label>الصف الدراسي<select value={grade} onChange={e=>setGrade(e.target.value)}><option value="1">الأول الثانوي</option><option value="2">الثاني الثانوي</option><option value="3">الثالث الثانوي</option></select></label>
              <label>الشعبة<select value={track} onChange={e=>setTrack(e.target.value)}><option>علمي علوم</option><option>علمي رياضة</option><option>أدبي</option><option>عام</option></select></label>
            </div>
          </>}
          {mode === "signup" && step === 2 && <>
            <div className="register-grid">
              <label className="wide-field">المادة الدينية<select value={religion} onChange={e=>setReligion(e.target.value)}><option>التربية الدينية الإسلامية</option><option>التربية الدينية المسيحية</option></select></label>
              <label className="wide-field">النوع<select required value={gender} onChange={e=>setGender(e.target.value)}><option value="">اختر النوع</option><option>ذكر</option><option>أنثى</option></select></label>
              <label className="wide-field">البريد الإلكتروني<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="البريد الإلكتروني" /></label>
              <label>كلمة المرور<input type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="كلمة المرور" /></label>
              <label>تأكيد كلمة المرور<input type="password" minLength={8} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="تأكيد كلمة المرور" /></label>
            </div>
            <label className="register-terms"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)} /> <span>أوافق على الشروط والأحكام واتفاقية استخدام الكورسات في منصة حسين يوسف للأحياء.</span></label>
          </>}
          {mode === "login" && <>
            <label className="wide-field">البريد الإلكتروني<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="البريد الإلكتروني" /></label>
            <label className="wide-field">كلمة المرور<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="كلمة المرور" /></label>
          </>}
          {message && <p className="notice" role="status">{message}</p>}
          <div className="register-actions">
            {mode === "signup" && step === 2 && <button type="button" className="register-prev" onClick={()=>{setStep(1);setMessage("");}}>السابق</button>}
            <button className="register-submit" disabled={busy}>{busy ? "جاري التنفيذ..." : mode === "login" ? "دخول" : step === 1 ? "التالي" : "طلب إنشاء حساب !"}</button>
          </div>
        </form>
      </section>
      <footer className="register-footer">© حسين يوسف – منصة الأحياء</footer>
    </main>
  );
}
