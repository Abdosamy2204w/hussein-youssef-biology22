"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ReferenceAuthActions() {
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [name, setName] = useState("");
  const [staff, setStaff] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        setLoading(false);
        return;
      }
      setSignedIn(true);
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", data.user.id)
        .maybeSingle();
      setName(profile?.full_name || data.user.email || "طالب");
      setStaff(profile?.role === "admin" || profile?.role === "teacher");
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  async function logout() {
    await createSupabaseBrowserClient().auth.signOut();
    window.location.href = "/";
  }

  if (loading) return <div className="reference-auth"><a className="solid-pill" href="/login">دخول</a></div>;

  if (!signedIn) return (
    <div className="reference-auth">
      <a className="outline-pill" href="/login?mode=signup">إنشاء حساب</a>
      <a className="solid-pill" href="/login">تسجيل الدخول</a>
    </div>
  );

  return (
    <div className="reference-auth reference-auth-signed">
      <span className="reference-welcome">أهلاً، {name}</span>
      <a className="outline-pill" href={staff ? "/teacher" : "/courses"}>{staff ? "لوحة التحكم" : "مساحتي التعليمية"}</a>
      <button className="solid-pill reference-logout" type="button" onClick={logout}>تسجيل الخروج</button>
    </div>
  );
}
