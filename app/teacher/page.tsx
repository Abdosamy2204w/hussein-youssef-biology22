"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import SiteHeader from "@/app/components/SiteHeader";

type Course = { id: string; title: string; grade: number; published: boolean };
type Quiz = { id: string; title: string; published: boolean };
type Assignment = { id: string; title: string; published: boolean };
type Lesson = { id: string; title: string; course_id: string; published: boolean };

export default function TeacherPage() {
  const [allowed,setAllowed] = useState(false);
  const [loading,setLoading] = useState(true);
  const [message,setMessage] = useState("جاري التحقق من الصلاحيات...");
  const [courses,setCourses] = useState<Course[]>([]);
  const [selectedCourse,setSelectedCourse] = useState("");
  const [quizzes,setQuizzes] = useState<Quiz[]>([]);
  const [assignments,setAssignments] = useState<Assignment[]>([]);
  const [lessons,setLessons] = useState<Lesson[]>([]);
  const [submissions,setSubmissions] = useState<any[]>([]);

  const [courseTitle,setCourseTitle] = useState("");
  const [courseDescription,setCourseDescription] = useState("");
  const [grade,setGrade] = useState("1");
  const [lessonTitle,setLessonTitle] = useState("");
  const [lessonDescription,setLessonDescription] = useState("");
  const [videoUrl,setVideoUrl] = useState("");
  const [assignmentTitle,setAssignmentTitle] = useState("");
  const [assignmentDescription,setAssignmentDescription] = useState("");
  const [dueAt,setDueAt] = useState("");
  const [quizTitle,setQuizTitle] = useState("");
  const [quizDescription,setQuizDescription] = useState("");
  const [duration,setDuration] = useState("30");
  const [activeQuiz,setActiveQuiz] = useState("");
  const [questionText,setQuestionText] = useState("");
  const [optionsText,setOptionsText] = useState("");
  const [correctOption,setCorrectOption] = useState("0");

  const db = useMemo(() => createSupabaseBrowserClient(), []);

  async function refresh() {
    const [c,q,a,s,l] = await Promise.all([
      db.from("courses").select("id,title,grade,published").order("created_at",{ascending:false}),
      db.from("quizzes").select("id,title,published").order("created_at",{ascending:false}),
      db.from("assignments").select("id,title,published").order("created_at",{ascending:false}),
      db.from("submissions").select("id,assignment_id,student_id,answer_text,submitted_at,grade,feedback").order("submitted_at",{ascending:false}).limit(100),
      db.from("lessons").select("id,title,course_id,published").order("created_at",{ascending:false})
    ]);
    const failed = [c, q, a, s, l].find(result => result.error);
    if (failed?.error) {
      setMessage("تعذر تحديث بعض بيانات لوحة الإدارة: " + failed.error.message);
      return;
    }
    setCourses(c.data||[]);
    setQuizzes(q.data||[]);
    setAssignments(a.data||[]);
    setLessons(l.data||[]);
    setSubmissions(s.data||[]);
    if(!selectedCourse && c.data?.[0]) setSelectedCourse(c.data[0].id);
  }

  useEffect(()=>{
    (async()=>{
      const {data:{user}}=await db.auth.getUser();
      if(!user){window.location.href="/login";return;}
      const {data:profile,error}=await db.from("profiles").select("role").eq("id",user.id).single();
      if(error || !profile || !["admin","teacher"].includes(profile.role)){
        setMessage("الصفحة مخصصة للمدرس وإدارة المنصة فقط.");setLoading(false);return;
      }
      setAllowed(true);
      await refresh();
      setLoading(false);
      setMessage("");
    })();
  },[]);


  async function seedDemoCourses(){
    setMessage("جاري تجهيز الكورسات التجريبية...");
    const {data:{user}}=await db.auth.getUser();
    if(!user){setMessage("سجّل الدخول أولاً.");return;}
    const samples=[
      {title:"أساسيات علم الأحياء والخلية",grade:1,description:"مدخل تفاعلي إلى علم الأحياء، تركيب الخلية ووظائف العضيات.",lessons:[["مقدمة في علم الأحياء","ما علم الأحياء؟ وما خصائص الكائنات الحية؟"],["تركيب الخلية","جولة مبسطة داخل الخلية ومكوناتها."]]},
      {title:"الوراثة وانتقال الصفات",grade:2,description:"افهم الجينات والكروموسومات وقواعد انتقال الصفات الوراثية.",lessons:[["مفاهيم الوراثة الأساسية","الجين والصفة والكروموسوم."],["قوانين مندل","تطبيقات مبسطة على انتقال الصفات."]]},
      {title:"مراجعة الأحياء الشاملة",grade:3,description:"مراجعة منظمة للمفاهيم الأساسية والتدريب على أسئلة المنهج.",lessons:[["تنظيم أجهزة جسم الإنسان","نظرة عامة على تكامل أجهزة الجسم."],["التدريب على أسئلة الأحياء","استراتيجيات فهم السؤال وتحليل الاختيارات."]]}
    ];
    let created=0;
    for(const sample of samples){
      const {data:existing}=await db.from("courses").select("id").eq("title",sample.title).eq("grade",sample.grade).limit(1);
      let courseId=existing?.[0]?.id;
      if(!courseId){
        const {data,error}=await db.from("courses").insert({title:sample.title,description:sample.description,grade:sample.grade,created_by:user.id,published:true}).select("id").single();
        if(error||!data){setMessage("تعذر إنشاء الكورس التجريبي: "+(error?.message||"خطأ غير معروف"));return;}
        courseId=data.id;created++;
      }
      for(let i=0;i<sample.lessons.length;i++){
        const [title,description]=sample.lessons[i];
        const {data:found}=await db.from("lessons").select("id").eq("course_id",courseId).eq("title",title).limit(1);
        if(!found?.length){
          const {error}=await db.from("lessons").insert({course_id:courseId,title,description,published:true,sort_order:i+1});
          if(error){setMessage("تم إنشاء بعض المحتوى، لكن تعذر إضافة درس: "+error.message);await refresh();return;}
        }
      }
    }
    await refresh();setMessage(created?"تم تجهيز 3 كورسات تجريبية مع 6 دروس منشورة.":"الكورسات التجريبية موجودة بالفعل وتم تحديث القائمة.");
  }

  async function createCourse(e:FormEvent){
    e.preventDefault();setMessage("جاري إنشاء الكورس...");
    const {data:{user}}=await db.auth.getUser();
    const {error}=await db.from("courses").insert({title:courseTitle,description:courseDescription,grade:Number(grade),created_by:user?.id,published:false});
    if(error){setMessage("تعذر إنشاء الكورس: "+error.message);return;}
    setCourseTitle("");setCourseDescription("");await refresh();setMessage("تم إنشاء الكورس كمسودة. اضغط نشر عندما يصبح جاهزاً.");
  }
  async function createLesson(e:FormEvent){
    e.preventDefault();if(!selectedCourse){setMessage("أنشئ كورساً أولاً.");return;}
    const {error}=await db.from("lessons").insert({course_id:selectedCourse,title:lessonTitle,description:lessonDescription,video_url:videoUrl||null,published:false});
    if(error){setMessage("تعذر حفظ الدرس: "+error.message);return;}
    setLessonTitle("");setLessonDescription("");setVideoUrl("");await refresh();setMessage("تم حفظ الدرس كمسودة.");
  }
  async function createAssignment(e:FormEvent){
    e.preventDefault();const {data:{user}}=await db.auth.getUser();
    const {error}=await db.from("assignments").insert({course_id:selectedCourse||null,title:assignmentTitle,description:assignmentDescription,due_at:dueAt?new Date(dueAt).toISOString():null,created_by:user?.id,published:false});
    if(error){setMessage("تعذر إنشاء الواجب: "+error.message);return;}
    setAssignmentTitle("");setAssignmentDescription("");setDueAt("");await refresh();setMessage("تم إنشاء الواجب كمسودة.");
  }
  async function createQuiz(e:FormEvent){
    e.preventDefault();const {data:{user}}=await db.auth.getUser();
    const {data,error}=await db.from("quizzes").insert({course_id:selectedCourse||null,title:quizTitle,description:quizDescription,duration_minutes:Number(duration),created_by:user?.id,published:false}).select("id").single();
    if(error||!data){setMessage("تعذر إنشاء الاختبار: "+(error?.message||"خطأ غير معروف"));return;}
    setActiveQuiz(data.id);setQuizTitle("");setQuizDescription("");await refresh();setMessage("تم إنشاء الاختبار. أضف أسئلته من القسم التالي.");
  }
  async function addQuestion(e:FormEvent){
    e.preventDefault();
    const opts=optionsText.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    if(opts.length<2||opts.length>10){setMessage("اكتب من اختيارين إلى عشرة اختيارات، كل اختيار في سطر.");return;}
    const correct=Number(correctOption);
    if(correct<0||correct>=opts.length){setMessage("حدد رقم إجابة صحيحة موجود ضمن الاختيارات.");return;}
    const {data:lastQuestion,error:lastError}=await db.from("quiz_questions").select("sort_order").eq("quiz_id",activeQuiz).order("sort_order",{ascending:false}).limit(1).maybeSingle();
    if(lastError){setMessage("تعذر تجهيز ترتيب السؤال: "+lastError.message);return;}
    const nextOrder=(lastQuestion?.sort_order??-1)+1;
    const {data,error}=await db.from("quiz_questions").insert({quiz_id:activeQuiz,question_text:questionText,options:opts,sort_order:nextOrder,points:1}).select("id").single();
    if(error||!data){setMessage("تعذر إضافة السؤال: "+(error?.message||"خطأ غير معروف"));return;}
    const key=await db.from("quiz_answer_key").insert({question_id:data.id,correct_option:correct});
    if(key.error){setMessage("أُضيف السؤال لكن تعذر حفظ مفتاح الإجابة: "+key.error.message);return;}
    setQuestionText("");setOptionsText("");setCorrectOption("0");setMessage("تمت إضافة السؤال ومفتاح إجابته.");
  }
  async function togglePublish(table:"courses"|"lessons"|"assignments"|"quizzes",id:string,published:boolean){
    if(table==="quizzes" && !published){
      const {data:questionRows,error:questionError}=await db.from("quiz_questions").select("id").eq("quiz_id",id);
      if(questionError){setMessage("تعذر التحقق من أسئلة الاختبار: "+questionError.message);return;}
      if(!questionRows?.length){setMessage("أضف سؤالاً واحداً على الأقل قبل نشر الاختبار.");return;}
      const {data:keyRows,error:keyError}=await db.from("quiz_answer_key").select("question_id").in("question_id",questionRows.map(row=>row.id));
      if(keyError){setMessage("تعذر التحقق من مفاتيح الإجابة: "+keyError.message);return;}
      if((keyRows?.length??0)!==questionRows.length){setMessage("لا يمكن نشر الاختبار قبل إضافة الإجابة الصحيحة لكل سؤال.");return;}
    }
    const {error}=await db.from(table).update({published:!published}).eq("id",id);
    if(error){setMessage("تعذر تغيير حالة النشر: "+error.message);return;}
    await refresh();setMessage(published?"تم إلغاء النشر.":"تم النشر بنجاح.");
  }
  async function gradeSubmission(id:string){
    const score=window.prompt("اكتب الدرجة الرقمية:");
    if(score===null)return;
    const numeric=Number(score);
    if(!Number.isFinite(numeric)||numeric<0){setMessage("اكتب درجة صحيحة غير سالبة.");return;}
    const feedback=window.prompt("ملاحظات للطالب (اختياري):")||"";
    const {error}=await db.from("submissions").update({grade:numeric,feedback}).eq("id",id);
    if(error){setMessage("تعذر حفظ التصحيح: "+error.message);return;}
    await refresh();setMessage("تم حفظ التصحيح.");
  }

  if(loading || !allowed)return <main className="auth-wrap"><section className="auth-card"><a href="/">الرئيسية</a><h1>لوحة المدرس</h1><p>{message}</p></section></main>;
  return <main className="page-shell dashboard">
    <SiteHeader section="إدارة المنصة" />
    <section className="section">
      <p className="eyebrow">لوحة تحكم المدرس</p><h1>إدارة المحتوى التعليمي</h1>
      <p className="muted">أنشئ المحتوى كمسودة، راجعه، ثم انشره ليظهر للطلاب.</p>
      {message&&<p className="notice" role="status">{message}</p>}
      <div className="grade-grid">
        <article className="grade-card"><h2>الكورسات ({courses.length})</h2><button type="button" className="primary-button" onClick={seedDemoCourses}>إضافة كورسات تجريبية جاهزة</button><form className="auth-form teacher-form" onSubmit={createCourse}>
          <label>اسم الكورس<input required value={courseTitle} onChange={e=>setCourseTitle(e.target.value)} /></label>
          <label>وصف الكورس<textarea value={courseDescription} onChange={e=>setCourseDescription(e.target.value)} /></label>
          <label>الصف الدراسي<select value={grade} onChange={e=>setGrade(e.target.value)}><option value="1">الأول الثانوي</option><option value="2">الثاني الثانوي</option><option value="3">الثالث الثانوي</option></select></label>
          <button className="primary-button">إنشاء كورس</button></form>
          {courses.map(c=><div className="lesson-row" key={c.id}><b>{c.title}</b><p>الصف {c.grade} الثانوي · {c.published?"منشور":"مسودة"}</p><button className="primary-button" onClick={()=>togglePublish("courses",c.id,c.published)}>{c.published?"إلغاء النشر":"نشر الكورس"}</button></div>)}
        </article>
        <article className="grade-card"><h2>إضافة درس</h2><form className="auth-form teacher-form" onSubmit={createLesson}>
          <label>الكورس<select required value={selectedCourse} onChange={e=>setSelectedCourse(e.target.value)}><option value="">اختر كورساً</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
          <label>عنوان الدرس<input required value={lessonTitle} onChange={e=>setLessonTitle(e.target.value)} /></label>
          <label>وصف الدرس<textarea value={lessonDescription} onChange={e=>setLessonDescription(e.target.value)} /></label>
          <label>رابط الفيديو (اختياري)<input type="url" value={videoUrl} onChange={e=>setVideoUrl(e.target.value)} placeholder="https://..." /></label>
          <button className="primary-button" disabled={!courses.length}>حفظ الدرس كمسودة</button></form>
        </article>
        <article className="grade-card"><h2>إضافة واجب</h2><form className="auth-form teacher-form" onSubmit={createAssignment}>
          <label>الكورس<select value={selectedCourse} onChange={e=>setSelectedCourse(e.target.value)}><option value="">بدون ربط بكورس</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
          <label>عنوان الواجب<input required value={assignmentTitle} onChange={e=>setAssignmentTitle(e.target.value)} /></label>
          <label>التعليمات<textarea required value={assignmentDescription} onChange={e=>setAssignmentDescription(e.target.value)} /></label>
          <label>آخر موعد (اختياري)<input type="datetime-local" value={dueAt} onChange={e=>setDueAt(e.target.value)} /></label>
          <button className="primary-button">إنشاء الواجب</button></form>
          {assignments.map(a=><div className="lesson-row" key={a.id}><b>{a.title}</b><p>{a.published?"منشور":"مسودة"}</p><button className="primary-button" onClick={()=>togglePublish("assignments",a.id,a.published)}>{a.published?"إلغاء النشر":"نشر الواجب"}</button></div>)}
        </article>
        <article className="grade-card"><h2>إنشاء اختبار</h2><form className="auth-form teacher-form" onSubmit={createQuiz}>
          <label>الكورس<select value={selectedCourse} onChange={e=>setSelectedCourse(e.target.value)}><option value="">بدون ربط بكورس</option>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
          <label>عنوان الاختبار<input required value={quizTitle} onChange={e=>setQuizTitle(e.target.value)} /></label>
          <label>وصف الاختبار<textarea value={quizDescription} onChange={e=>setQuizDescription(e.target.value)} /></label>
          <label>المدة بالدقائق<input type="number" min="1" max="300" required value={duration} onChange={e=>setDuration(e.target.value)} /></label>
          <button className="primary-button">إنشاء اختبار</button></form>
          <label>الاختبار لإضافة سؤال إليه<select value={activeQuiz} onChange={e=>setActiveQuiz(e.target.value)}><option value="">اختر اختباراً</option>{quizzes.map(q=><option key={q.id} value={q.id}>{q.title}</option>)}</select></label>
          {activeQuiz&&<form className="auth-form teacher-form" onSubmit={addQuestion}>
            <label>نص السؤال<textarea required value={questionText} onChange={e=>setQuestionText(e.target.value)} /></label>
            <label>الاختيارات (كل اختيار في سطر)<textarea required value={optionsText} onChange={e=>setOptionsText(e.target.value)} /></label>
            <label>رقم الإجابة الصحيحة (ابدأ من 0)<input type="number" min="0" max="9" value={correctOption} onChange={e=>setCorrectOption(e.target.value)} /></label>
            <button className="primary-button">إضافة السؤال</button></form>}
          {quizzes.map(q=><div className="lesson-row" key={q.id}><b>{q.title}</b><p>{q.published?"منشور":"مسودة"}</p><button className="primary-button" onClick={()=>togglePublish("quizzes",q.id,q.published)}>{q.published?"إلغاء النشر":"نشر الاختبار"}</button></div>)}
        </article>
      </div>
      <section className="lesson-panel"><h2>الدروس ({lessons.length})</h2>{lessons.length===0?<p>لم تتم إضافة دروس بعد.</p>:lessons.map(l=><article className="lesson-row" key={l.id}><b>{l.title}</b><p>{courses.find(c=>c.id===l.course_id)?.title||"كورس" } · {l.published?"منشور":"مسودة"}</p><button className="primary-button" onClick={()=>togglePublish("lessons",l.id,l.published)}>{l.published?"إلغاء النشر":"نشر الدرس"}</button></article>)}</section>
      <section className="lesson-panel"><h2>إجابات الطلاب ({submissions.length})</h2>{submissions.length===0?<p>لا توجد إجابات مستلمة حتى الآن.</p>:submissions.map(s=><article className="lesson-row" key={s.id}><p>إجابة الطالب: {s.answer_text}</p><small>{new Date(s.submitted_at).toLocaleString("ar-EG")}</small><p>الدرجة: {s.grade??"لم تُصحح"} {s.feedback&&"· "+s.feedback}</p><button className="primary-button" onClick={()=>gradeSubmission(s.id)}>تصحيح الإجابة</button></article>)}</section>
    </section>
  </main>;
}
