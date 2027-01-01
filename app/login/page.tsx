"use client";

import { FormEvent, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Mode = "login" | "signup";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("1");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("mode") === "signup") {
      setMode("signup");
    }
  }, []);

  function changeMode(next: Mode) {
    setMode(next);
    setStep(1);
    setMessage("");
    setPassword("");
    setConfirmPassword("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (mode === "signup" && step === 1) {
      if (!name.trim()) {
        setMessage("اكتب اسمك بالكامل للمتابعة.");
        return;
      }
      setStep(2);
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setMessage("كلمتا المرور غير متطابقتين.");
      return;
    }
    if (mode === "signup" && !accepted) {
      setMessage("يرجى الموافقة على شروط استخدام المنصة للمتابعة.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login?confirmed=1`,
            data: { full_name: name.trim(), grade: Number(grade) }
          }
        });
        if (error) throw error;

        if (data.session) {
          window.location.replace("/");
          return;
        }
        setMessage("تم إنشاء طلب الحساب. افتح رسالة تأكيد البريد الإلكتروني، ثم ارجع وسجّل الدخول.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password
        });
        if (error) throw error;
        window.location.replace("/");
        return;
      }
    } catch (error) {
      const raw = error instanceof Error ? error.message : "";
      const friendly = raw.toLowerCase().includes("invalid login credentials")
        ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
        : raw.toLowerCase().includes("email not confirmed")
          ? "أكد بريدك الإلكتروني من الرسالة التي وصلتك أولاً."
          : raw || "حدث خطأ غير متوقع. حاول مرة أخرى.";
      setMessage(friendly);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="register-page">
      <div className="register-top">
        <a href="/" className="register-back">الرجوع للرئيسية</a>
        <a href="/" className="register-brand"><span className="register-mark">❧</span><span>حسين يوسف للأحياء<small>معًا نحو التفوق والتميز</small></span></a>
      </div>

      <section className="register-card">
        {mode === "signup" && (
          <div className="register-progress">
            <span>{step === 1 ? "50%" : "100%"}</span>
            <div className="progress-track"><i style={{ width: step === 1 ? "50%" : "100%" }} /></div>
            <small>{step === 1 ? "بيانات الطالب" : "بيانات الحساب"}</small>
          </div>
        )}

        <div className="register-heading">
          <div className="register-logo">🧬 <b>منصة الأحياء</b></div>
          <h1>{mode === "login" ? "تسجيل الدخول" : "إنشاء حساب طالب"}</h1>
          <p>{mode === "login" ? "أدخل بياناتك لمتابعة دروسك وكورساتك." : "بيانات أساسية لإنشاء حسابك والوصول إلى محتوى صفك الدراسي."}</p>
          <div className="register-switch">
            {mode === "login" ? <>ليس لديك حساب؟ <button type="button" onClick={() => changeMode("signup")}>إنشاء حساب جديد</button></> : <>لديك حساب بالفعل؟ <button type="button" onClick={() => changeMode("login")}>تسجيل الدخول</button></>}
          </div>
        </div>

        <form className="register-form" onSubmit={submit}>
          {mode === "signup" && step === 1 && (
            <div className="register-grid">
              <label className="wide-field">اسم الطالب بالكامل
                <input required autoComplete="name" value={name} onChange={event => setName(event.target.value)} placeholder="اكتب اسمك بالكامل" />
              </label>
              <label className="wide-field">الصف الدراسي
                <select value={grade} onChange={event => setGrade(event.target.value)}>
                  <option value="1">الأول الثانوي</option>
                  <option value="2">الثاني الثانوي</option>
                  <option value="3">الثالث الثانوي</option>
                </select>
              </label>
            </div>
          )}

          {(mode === "login" || (mode === "signup" && step === 2)) && (
            <>
              <label className="wide-field">البريد الإلكتروني
                <input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="البريد الإلكتروني" />
              </label>
              <label className="wide-field">كلمة المرور
                <input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={event => setPassword(event.target.value)} placeholder="٨ أحرف على الأقل" />
              </label>
              {mode === "signup" && (
                <>
                  <label className="wide-field">تأكيد كلمة المرور
                    <input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="أعد كتابة كلمة المرور" />
                  </label>
                  <label className="register-terms">
                    <input type="checkbox" checked={accepted} onChange={event => setAccepted(event.target.checked)} />
                    <span>أوافق على شروط استخدام منصة حسين يوسف للأحياء.</span>
                  </label>
                </>
              )}
            </>
          )}

          {message && <p className="notice" role="alert">{message}</p>}
          <div className="register-actions">
            {mode === "signup" && step === 2 && (
              <button type="button" className="register-prev" disabled={busy} onClick={() => { setStep(1); setMessage(""); }}>السابق</button>
            )}
            <button className="register-submit" disabled={busy}>
              {busy ? "جاري التنفيذ..." : mode === "login" ? "دخول" : step === 1 ? "التالي" : "إنشاء الحساب"}
            </button>
          </div>
        </form>
      </section>
      <footer className="register-footer">© حسين يوسف – منصة الأحياء</footer>
    </main>
  );
}
