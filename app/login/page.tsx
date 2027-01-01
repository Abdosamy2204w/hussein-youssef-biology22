"use client";

import { FormEvent, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("1");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user) {
          const { error: profileError } = await supabase.from("profiles").insert({
            id: data.user.id, full_name: name, grade: Number(grade), role: "student"
          });
          if (profileError) throw profileError;
        }
        setMessage("تم إنشاء الحساب. لو تأكيد البريد مفعّل، افتح رسالة التأكيد ثم سجّل الدخول.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = "/courses";
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "حصل خطأ، حاول مرة أخرى.");
    } finally { setBusy(false); }
  }

  return <main className="auth-wrap"><section className="auth-card">
    <a className="back-link" href="/">← الرئيسية</a>
    <p className="eyebrow">حسين يوسف – منصة الأحياء</p>
    <h1>{mode === "login" ? "أهلاً بعودتك" : "أنشئ حساب الطالب"}</h1>
    <p className="muted">سجّل دخولك لمتابعة دروسك وكورساتك.</p>
    <form onSubmit={submit} className="auth-form">
      {mode === "signup" && <>
        <label>الاسم بالكامل<input required value={name} onChange={e=>setName(e.target.value)} /></label>
        <label>الصف الدراسي<select value={grade} onChange={e=>setGrade(e.target.value)}><option value="1">الأول الثانوي</option><option value="2">الثاني الثانوي</option><option value="3">الثالث الثانوي</option></select></label>
      </>}
      <label>البريد الإلكتروني<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
      <label>كلمة المرور<input type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} /></label>
      <button className="primary-button full" disabled={busy}>{busy ? "جاري التنفيذ..." : mode === "login" ? "تسجيل الدخول" : "إنشاء الحساب"}</button>
    </form>
    {message && <p className="notice" role="status">{message}</p>}
    <button className="switch-mode" onClick={()=>{setMode(mode==="login"?"signup":"login");setMessage("");}}>
      {mode === "login" ? "ليس لديك حساب؟ أنشئ حساباً" : "لديك حساب بالفعل؟ سجّل الدخول"}
    </button>
  </section></main>;
}
