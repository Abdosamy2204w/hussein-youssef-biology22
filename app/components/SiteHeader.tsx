"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SiteHeader({ section = "مساحتي التعليمية" }: { section?: string }) {
  const [name,setName]=useState(""); const [staff,setStaff]=useState(false); const [ready,setReady]=useState(false);
  useEffect(()=>{ const db=createSupabaseBrowserClient(); db.auth.getUser().then(async ({data})=>{ if(data.user){ const {data:p}=await db.from("profiles").select("full_name,role").eq("id",data.user.id).maybeSingle(); setName(p?.full_name||data.user.email||"طالب"); setStaff(p?.role==="admin"||p?.role==="teacher"); } setReady(true); }); },[]);
  async function logout(){await createSupabaseBrowserClient().auth.signOut();window.location.href="/";}
  return <header className="topbar site-topbar"><a className="brand" href="/">حسين يوسف <span>{section}</span></a><nav className="site-nav"><a href="/">الرئيسية</a><a href="/courses">الكورسات</a><a href="/quizzes">الاختبارات</a><a href="/assignments">الواجبات</a>{staff&&<a href="/teacher">لوحة الإدارة</a>}{ready&&name?<><span className="site-user">أهلاً {name}</span><button className="logout" onClick={logout}>خروج</button></>:<a href="/login">تسجيل الدخول</a>}</nav></header>;
}
