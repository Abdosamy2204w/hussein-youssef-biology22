"use client";

import { useEffect,useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Quiz={id:string;title:string;description:string|null;duration_minutes:number|null;course_id:string|null};
type Question={id:string;question_text:string;options:string[];points:number};
type Attempt={id:string;quiz_id:string;score:number|null;submitted_at:string|null};

export default function QuizzesPage(){
 const db=createSupabaseBrowserClient();
 const [items,setItems]=useState<Quiz[]>([]);
 const [questions,setQuestions]=useState<Question[]>([]);
 const [answers,setAnswers]=useState<Record<string,number>>({});
 const [active,setActive]=useState<Quiz|null>(null);
 const [attempts,setAttempts]=useState<Attempt[]>([]);
 const [userId,setUserId]=useState("");
 const [message,setMessage]=useState("جاري تحميل الاختبارات...");
 const [busy,setBusy]=useState(false);
 const [lastScore,setLastScore]=useState<number|null>(null);

 async function load(){
  const {data:{user}}=await db.auth.getUser();
  if(!user){window.location.href="/login";return;}
  setUserId(user.id);
  const [q,a]=await Promise.all([
   db.from("quizzes").select("id,title,description,duration_minutes,course_id").eq("published",true).order("created_at",{ascending:false}),
   db.from("quiz_attempts").select("id,quiz_id,score,submitted_at").eq("student_id",user.id).order("created_at",{ascending:false}).limit(50)
  ]);
  if(q.error){setMessage("تعذر تحميل الاختبارات: "+q.error.message);return;}
  setItems(q.data||[]);setAttempts(a.data||[]);
  setMessage(q.data?.length?"":"لا توجد اختبارات منشورة حتى الآن. ستظهر هنا فور نشر المدرس لها.");
 }
 useEffect(()=>{load();},[]);

 async function startQuiz(quiz:Quiz){
  setMessage("جاري فتح الاختبار...");
  const {data,error}=await db.from("quiz_questions").select("id,question_text,options,points").eq("quiz_id",quiz.id).order("sort_order",{ascending:true});
  if(error){setMessage("تعذر تحميل الأسئلة: "+error.message);return;}
  if(!data?.length){setMessage("هذا الاختبار لا يحتوي على أسئلة بعد.");return;}
  setActive(quiz);setQuestions(data as Question[]);setAnswers({});setLastScore(null);setMessage("");
 }
 async function submitQuiz(){
  if(!active||!userId)return;
  if(questions.some(q=>answers[q.id]===undefined)){setMessage("جاوب عن كل الأسئلة قبل التسليم.");return;}
  setBusy(true);setMessage("جاري تصحيح الاختبار...");
  const {data:attempt,error:attemptError}=await db.from("quiz_attempts").insert({quiz_id:active.id,student_id:userId}).select("id").single();
  if(attemptError||!attempt){setMessage("تعذر بدء محاولة التصحيح: "+(attemptError?.message||"خطأ غير معروف"));setBusy(false);return;}
  const rows=questions.map(q=>({attempt_id:attempt.id,question_id:q.id,selected_option:answers[q.id]}));
  const {error:answersError}=await db.from("quiz_answers").insert(rows);
  if(answersError){setMessage("تعذر حفظ الإجابات: "+answersError.message);setBusy(false);return;}
  const {data:score,error:scoreError}=await db.rpc("submit_quiz_attempt",{p_attempt_id:attempt.id});
  if(scoreError){setMessage("تم حفظ إجاباتك لكن تعذر إظهار الدرجة: "+scoreError.message);setBusy(false);return;}
  setLastScore(Number(score));setActive(null);setQuestions([]);setAnswers({});
  setMessage("تم تسليم الاختبار وتصحيحه بنجاح.");
  await load();setBusy(false);
 }
 return <main className="page-shell dashboard">
  <header className="topbar"><a className="brand" href="/">حسين يوسف <span>الاختبارات</span></a><nav><a href="/courses">الكورسات</a><a href="/assignments">الواجبات</a><a href="/">الرئيسية</a></nav></header>
  <section className="section"><p className="eyebrow">تدريب وقياس مستوى</p><h1>اختباراتك</h1>
   {message&&<p className="notice" role="status">{message}</p>}
   {lastScore!==null&&<article className="grade-card"><h2>نتيجتك: {lastScore}%</h2><p>{lastScore>=85?"ممتاز! استمر في التقدم.":lastScore>=60?"أداء جيد، راجع النقاط التي تحتاج إلى تدريب.":"راجع الدروس وحاول مرة أخرى عند إتاحة اختبار جديد."}</p></article>}
   {active&&<section className="lesson-panel"><h2>{active.title}</h2><p>{active.description}</p><p className="muted">المدة المحددة: {active.duration_minutes||"غير محددة"} دقيقة</p>
    {questions.map((q,i)=><article className="lesson-row" key={q.id}><h3>{i+1}. {q.question_text}</h3>{q.options.map((option,index)=><label key={index} style={{display:"flex",gap:10,alignItems:"center",padding:"8px 0"}}><input type="radio" name={q.id} checked={answers[q.id]===index} onChange={()=>setAnswers(v=>({...v,[q.id]:index}))}/>{option}</label>)}</article>)}
    <button className="primary-button" disabled={busy} onClick={submitQuiz}>{busy?"جاري التصحيح...":"تسليم الاختبار"}</button>
    <button className="logout" onClick={()=>{setActive(null);setQuestions([]);setAnswers({});setMessage("تم إلغاء المحاولة قبل التسليم.");}}>إلغاء</button>
   </section>}
   {!active&&<div className="grade-grid">{items.map(q=><article className="grade-card" key={q.id}><span className="course-tag">اختبار منشور</span><h3>{q.title}</h3><p>{q.description}</p><p className="muted">المدة: {q.duration_minutes||"غير محددة"} دقيقة</p><button className="primary-button" onClick={()=>startQuiz(q)}>ابدأ الاختبار</button></article>)}</div>}
   <section className="lesson-panel"><h2>محاولاتي السابقة</h2>{attempts.length===0?<p>لم تسلّم أي اختبار بعد.</p>:attempts.filter(a=>a.submitted_at).map(a=><article className="lesson-row" key={a.id}><b>{items.find(q=>q.id===a.quiz_id)?.title||"اختبار"}</b><p>النتيجة: {a.score??"قيد المراجعة"}{a.score!==null?"%":""}</p><small>{a.submitted_at?new Date(a.submitted_at).toLocaleString("ar-EG"):""}</small></article>)}</section>
  </section>
 </main>;
}
