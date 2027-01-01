"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import SiteHeader from "@/app/components/SiteHeader";

type Assignment={id:string;title:string;description:string|null;due_at:string|null;course_id:string|null};
type Submission={id:string;assignment_id:string;answer_text:string;submitted_at:string;grade:number|null;feedback:string|null};
export default function AssignmentsPage(){
 const db=useMemo(()=>createSupabaseBrowserClient(),[]);
 const [items,setItems]=useState<Assignment[]>([]);
 const [answers,setAnswers]=useState<Record<string,string>>({});
 const [submissions,setSubmissions]=useState<Submission[]>([]);
 const [message,setMessage]=useState("جاري تحميل الواجبات...");\n const [busyId,setBusyId]=useState("");
 const load=useCallback(async()=>{
  const {data:{user},error:authError}=await db.auth.getUser();
  if(authError){setMessage("تعذر التحقق من تسجيل الدخول: "+authError.message);return;}
  if(!user){window.location.replace("/login");return;}
  const {data:profile,error:profileError}=await db.from("profiles").select("grade,role").eq("id",user.id).maybeSingle();
  if(profileError){setMessage("تعذر تحميل بيانات الصف الدراسي: "+profileError.message);return;}
  let assignmentQuery=db.from("assignments").select("id,title,description,due_at,course_id").eq("published",true).order("created_at",{ascending:false});
  if(profile?.role!=="admin"&&profile?.role!=="teacher"){
   if(profile?.grade){
    const {data:courseRows,error:courseError}=await db.from("courses").select("id").eq("grade",profile.grade).eq("published",true);
    if(courseError){setMessage("تعذر تحديد كورسات صفك الدراسي: "+courseError.message);return;}
    const courseIds=(courseRows||[]).map(course=>course.id);
    assignmentQuery=courseIds.length?assignmentQuery.or(`course_id.is.null,course_id.in.(${courseIds.join(",")})`):assignmentQuery.is("course_id",null);
   }else{
    assignmentQuery=assignmentQuery.is("course_id",null);
   }
  }
  const [a,s]=await Promise.all([
   assignmentQuery,
   db.from("submissions").select("id,assignment_id,answer_text,submitted_at,grade,feedback").eq("student_id",user.id).order("submitted_at",{ascending:false})
  ]);
  if(a.error){setMessage("تعذر تحميل الواجبات: "+a.error.message);return;}
  if(s.error){setMessage("تعذر تحميل سجل إجاباتك: "+s.error.message);return;}
  setItems(a.data||[]);setSubmissions(s.data||[]);
  setMessage(a.data?.length?"":"لا توجد واجبات منشورة حالياً. ستظهر هنا عند نشر المدرس لها.");
 }
 useEffect(()=>{void load();},[load]);
 async function send(e:FormEvent,id:string){
  e.preventDefault();
  if(busyId)return;
  const answer=(answers[id]||"").trim();
  if(!answer){setMessage("اكتب إجابتك قبل الإرسال.");return;}
  setBusyId(id);
  try{
   const {data:{user},error:authError}=await db.auth.getUser();
   if(authError||!user){setMessage("انتهت جلسة تسجيل الدخول. سجّل الدخول مرة أخرى.");return;}
   const {error}=await db.from("submissions").insert({assignment_id:id,student_id:user.id,answer_text:answer});
   if(error){setMessage("تعذر إرسال الإجابة: "+error.message);return;}
   setAnswers(v=>({...v,[id]:""}));setMessage("تم إرسال إجابتك بنجاح.");await load();
  }catch{
   setMessage("حدث خطأ غير متوقع أثناء إرسال الواجب. حاول مرة أخرى.");
  }finally{
   setBusyId("");
  }
 }
 return <main className="page-shell dashboard">
  <SiteHeader section="الواجبات" />
  <section className="section"><p className="eyebrow">تدريب ومتابعة</p><h1>واجباتي</h1>{message&&<p className="notice" role="status">{message}</p>}
   <div className="grade-grid">{items.map(a=><article className="grade-card" key={a.id}><h3>{a.title}</h3><p>{a.description}</p>{a.due_at&&<small>آخر موعد: {new Date(a.due_at).toLocaleString("ar-EG")}</small>}<form className="auth-form" onSubmit={e=>send(e,a.id)}><label>إجابتك<textarea required value={answers[a.id]||""} onChange={e=>setAnswers(v=>({...v,[a.id]:e.target.value}))}/></label><button className="primary-button" disabled={busyId===a.id}>{busyId===a.id?"جاري الإرسال...":"إرسال الواجب"}</button></form></article>)}</div>
   <section className="lesson-panel"><h2>إجاباتك السابقة</h2>{submissions.length===0?<p>لم ترسل أي واجب بعد.</p>:submissions.map(s=><article className="lesson-row" key={s.id}><p>{items.find(a=>a.id===s.assignment_id)?.title||"واجب"}</p><p>{s.answer_text}</p><p>الدرجة: {s.grade??"لم تُصحح بعد"}</p>{s.feedback&&<p>ملاحظات المدرس: {s.feedback}</p>}<small>{new Date(s.submitted_at).toLocaleString("ar-EG")}</small></article>)}</section>
  </section>
 </main>;
}
