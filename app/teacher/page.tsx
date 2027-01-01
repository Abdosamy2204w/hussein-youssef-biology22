"use client";

import { FormEvent, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function TeacherPage() {
  const [allowed,setAllowed] = useState(false);
  const [courses,setCourses] = useState<{id:string;title:string}[]>([]);
  const [title,setTitle] = useState("");
  const [description,setDescription] = useState("");
  const [grade,setGrade] = useState("1");
  const [message,setMessage] = useState("جاري التحقق من الصلاحيات...");
  useEffect(()=>{(async()=>{
    const db=createSupabaseBrowserClient();
    const {data:{user}}=await db.auth.getUser();
    if(!user){window.location.href="/login";return;}
    const {data:profile}=await db.from("profiles").select("role").eq("id",user.id).single();
    if(!profile || !["admin","teacher"].includes(profile.role)){setMessage("الصفحة مخصصة للمدرس وإدارة المنصة فقط.");return;}
    setAllowed(true);setMessage("");
    const {data}=await db.from("courses").select("id,title").order("created_at",{ascending:false});
    setCourses(data||[]);
  })()},[]);
  async function addCourse(e:FormEvent){e.preventDefault();setMessage("جاري حفظ الكورس...");
    const db=createSupabaseBrowserClient();
    const {data:{user}}=await db.auth.getUser();
    const {error}=await db.from("courses").insert({title,description,grade:Number(grade),created_by:user?.id,published:false});
    if(error){setMessage("لم يتم الحفظ: "+error.message);return;}
    setTitle("");setDescription("");setMessage("تم إنشاء الكورس كمسودة. انشره بعد مراجعة المحتوى من لوحة Supabase.");
    const {data}=await db.from("courses").select("id,title").order("created_at",{ascending:false});setCourses(data||[]);
  }
  if(!allowed)return <main className="auth-wrap"><section className="auth-card"><a href="/">الرئيسية</a><h1>لوحة المدرس</h1><p>{message}</p></section></main>;
  return <main className="page-shell dashboard"><header className="topbar"><a className="brand" href="/">حسين يوسف <span>لوحة المدرس</span></a><nav><a href="/courses">الكورسات</a></nav></header><section className="section"><p className="eyebrow">إدارة المحتوى</p><h1>إضافة كورس جديد</h1><form className="auth-form teacher-form" onSubmit={addCourse}><label>اسم الكورس<input required value={title} onChange={e=>setTitle(e.target.value)}/></label><label>وصف الكورس<textarea value={description} onChange={e=>setDescription(e.target.value)}/></label><label>الصف الدراسي<select value={grade} onChange={e=>setGrade(e.target.value)}><option value="1">الأول الثانوي</option><option value="2">الثاني الثانوي</option><option value="3">الثالث الثانوي</option></select></label><button className="primary-button">حفظ كمسودة</button></form>{message&&<p className="notice">{message}</p>}<h2>الكورسات الحالية</h2><ul>{courses.map(c=><li key={c.id}>{c.title}</li>)}</ul></section></main>;
}
