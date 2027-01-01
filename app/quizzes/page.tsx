"use client";

import { useEffect,useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
type Quiz={id:string;title:string;description:string|null;duration_minutes:number|null;course_id:string|null};
export default function QuizzesPage(){
 const [items,setItems]=useState<Quiz[]>([]);const [message,setMessage]=useState("جاري تحميل الاختبارات...");
 useEffect(()=>{(async()=>{const db=createSupabaseBrowserClient();const {data:{user}}=await db.auth.getUser();if(!user){window.location.href="/login";return;}const {data,error}=await db.from("quizzes").select("id,title,description,duration_minutes,course_id").eq("published",true).order("created_at",{ascending:false});if(error)setMessage(error.message);else{setItems(data||[]);setMessage(data?.length?"":"لا توجد اختبارات منشورة حالياً.");}})()},[]);
 return <main className="page-shell dashboard"><header className="topbar"><a className="brand" href="/">حسين يوسف <span>الاختبارات</span></a><nav><a href="/courses">الكورسات</a><a href="/assignments">الواجبات</a></nav></header><section className="section"><p className="eyebrow">اختبر فهمك</p><h1>الاختبارات</h1>{message&&<p className="notice">{message}</p>}<div className="grade-grid">{items.map(q=><article className="grade-card" key={q.id}><h3>{q.title}</h3><p>{q.description}</p><p className="muted">المدة: {q.duration_minutes||"غير محددة"} دقيقة</p><span className="course-tag">متاح قريباً داخل المنصة</span></article>)}</div></section></main>;
}
