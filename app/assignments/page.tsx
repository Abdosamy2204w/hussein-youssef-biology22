"use client";

import { FormEvent, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Assignment={id:string;title:string;description:string|null;due_at:string|null;course_id:string|null};
type Submission={id:string;assignment_id:string;answer_text:string;submitted_at:string;grade:number|null;feedback:string|null};
export default function AssignmentsPage(){
 const db=createSupabaseBrowserClient();
 const [items,setItems]=useState<Assignment[]>([]);
 const [answers,setAnswers]=useState<Record<string,string>>({});
 const [submissions,setSubmissions]=useState<Submission[]>([]);
 const [message,setMessage]=useState("جاري تحميل الواجبات...");
 async function load(){
  const {data:{user}}=await db.auth.getUser();
  if(!user){window.location.href="/login";return;}
  const [a,s]=await Promise.all([
   db.from("assignments").select("id,title,description,due_at,course_id").eq("published",true).order("created_at",{ascending:false}),
   db.from("submissions").select("id,assignment_id,answer_text,submitted_at,grade,feedback").eq("student_id",user.id).order("submitted_at",{ascending:false})
  ]);
  if(a.error){setMessage("تعذر تحميل الواجبات: "+a.error.message);return;}
  if(s.error){setMessage("تعذر تحميل سجل إجاباتك: "+s.error.message);return;}
  setItems(a.data||[]);setSubmissions(s.data||[]);
  setMessage(a.data?.length?"":"لا توجد واجبات منشورة حالياً. ستظهر هنا عند نشر المدرس لها.");
 }
 useEffect(()=>{load();},[]);
 async function send(e:FormEvent,id:string){
  e.preventDefault();const {data:{user}}=await db.auth.getUser();if(!user)return;
  const {error}=await db.from("submissions").insert({assignment_id:id,student_id:user.id,answer_text:answers[id]||""});
  if(error){setMessage("تعذر إرسال الإجابة: "+error.message);return;}
  setAnswers(v=>({...v,[id]:""}));setMessage("تم إرسال إجابتك بنجاح.");await load();
 }
 return <main className="page-shell dashboard">
  <header className="topbar"><a className="brand" href="/">حسين يوسف <span>الواجبات</span></a><nav><a href="/courses">الكورسات</a><a href="/quizzes">الاختبارات</a><a href="/">الرئيسية</a></nav></header>
  <section className="section"><p className="eyebrow">تدريب ومتابعة</p><h1>واجباتي</h1>{message&&<p className="notice" role="status">{message}</p>}
   <div className="grade-grid">{items.map(a=><article className="grade-card" key={a.id}><h3>{a.title}</h3><p>{a.description}</p>{a.due_at&&<small>آخر موعد: {new Date(a.due_at).toLocaleString("ar-EG")}</small>}<form className="auth-form" onSubmit={e=>send(e,a.id)}><label>إجابتك<textarea required value={answers[a.id]||""} onChange={e=>setAnswers(v=>({...v,[a.id]:e.target.value}))}/></label><button className="primary-button">إرسال الواجب</button></form></article>)}</div>
   <section className="lesson-panel"><h2>إجاباتك السابقة</h2>{submissions.length===0?<p>لم ترسل أي واجب بعد.</p>:submissions.map(s=><article className="lesson-row" key={s.id}><p>{items.find(a=>a.id===s.assignment_id)?.title||"واجب"}</p><p>{s.answer_text}</p><p>الدرجة: {s.grade??"لم تُصحح بعد"}</p>{s.feedback&&<p>ملاحظات المدرس: {s.feedback}</p>}<small>{new Date(s.submitted_at).toLocaleString("ar-EG")}</small></article>)}</section>
  </section>
 </main>;
}
