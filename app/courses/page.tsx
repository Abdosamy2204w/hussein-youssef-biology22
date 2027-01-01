"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Course = { id: string; title: string; description: string | null; grade: number };
type Lesson = { id: string; title: string; description: string | null; video_url: string | null };

export default function CoursesPage() {
  const [courses,setCourses] = useState<Course[]>([]);
  const [lessons,setLessons] = useState<Lesson[]>([]);
  const [selected,setSelected] = useState<string>("");
  const [userName,setUserName] = useState("");
  const [status,setStatus] = useState("جاري تحميل الكورسات...");
  const [staff,setStaff] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    async function load() {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) { window.location.href="/login"; return; }
      const { data: profile } = await supabase.from("profiles").select("full_name,role,grade").eq("id",auth.user.id).single();
      setUserName(profile?.full_name || auth.user.email || "طالب");
      setStaff(profile?.role === "admin" || profile?.role === "teacher");
      let query = supabase.from("courses").select("id,title,description,grade").eq("published",true).order("created_at",{ascending:false});
      if (profile?.grade) query = query.eq("grade",profile.grade);
      const { data,error } = await query;
      if (error) { setStatus("تعذر تحميل الكورسات: "+error.message); return; }
      setCourses(data || []); setStatus(data?.length ? "" : "لسه مفيش كورسات منشورة للصف الدراسي ده.");
    }
    load();
  },[]);

  async function showLessons(courseId:string) {
    setSelected(courseId); setLessons([]);
    const {data,error} = await createSupabaseBrowserClient().from("lessons").select("id,title,description,video_url").eq("course_id",courseId).eq("published",true).order("sort_order");
    if(error) setStatus("تعذر تحميل الدروس: "+error.message);
    else setLessons(data || []);
  }

  async function logout() { await createSupabaseBrowserClient().auth.signOut(); window.location.href="/"; }

  return <main className="page-shell dashboard">
    <header className="topbar"><a className="brand" href="/">حسين يوسف <span>منصة الأحياء</span></a><nav><span>أهلاً {userName}</span>{staff && <a href="/teacher">لوحة المدرس</a>}<button className="logout" onClick={logout}>خروج</button></nav></header>
    <section className="section"><p className="eyebrow">مكتبة التعلم</p><h1>كورسات الأحياء</h1><p className="muted">اختار الكورس لعرض الدروس المنشورة.</p>
      {status && <p className="notice">{status}</p>}
      <div className="grade-grid">{courses.map(course=><article className="grade-card" key={course.id}><span className="course-tag">الصف {course.grade} الثانوي</span><h3>{course.title}</h3><p>{course.description}</p><button className="primary-button" onClick={()=>showLessons(course.id)}>عرض الدروس</button></article>)}</div>
      {selected && <section className="lesson-panel"><h2>الدروس</h2>{lessons.length===0?<p>لا توجد دروس منشورة في هذا الكورس حتى الآن.</p>:lessons.map(lesson=><article className="lesson-row" key={lesson.id}><h3>{lesson.title}</h3><p>{lesson.description}</p>{lesson.video_url && <a href={lesson.video_url} target="_blank" rel="noreferrer">مشاهدة الدرس</a>}</article>)}</section>}
    </section>
  </main>;
}
