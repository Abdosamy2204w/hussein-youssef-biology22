"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import SiteHeader from "@/app/components/SiteHeader";

type Quiz = { id: string; title: string; description: string | null; duration_minutes: number | null; course_id: string | null };
type Question = { id: string; question_text: string; options: string[]; points: number };
type Attempt = { id: string; quiz_id: string; score: number | null; submitted_at: string | null };

export default function QuizzesPage() {
  const db = useMemo(() => createSupabaseBrowserClient(), []);
  const [items, setItems] = useState<Quiz[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [active, setActive] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [message, setMessage] = useState("جاري تحميل الاختبارات...");
  const [busy, setBusy] = useState(false);
  const [lastScore, setLastScore] = useState<number | null>(null);

  const load = useCallback(async () => {
    const { data: { user }, error: authError } = await db.auth.getUser();
    if (authError) {
      setMessage("تعذر التحقق من تسجيل الدخول: " + authError.message);
      return;
    }
    if (!user) {
      window.location.replace("/login");
      return;
    }

    const { data: profile, error: profileError } = await db.from("profiles").select("grade,role").eq("id", user.id).maybeSingle();
    if (profileError) {
      setMessage("تعذر تحميل بيانات الصف الدراسي: " + profileError.message);
      return;
    }

    let quizQuery = db.from("quizzes").select("id,title,description,duration_minutes,course_id").eq("published", true).order("created_at", { ascending: false });
    if (profile?.role !== "admin" && profile?.role !== "teacher") {
      if (profile?.grade) {
        const { data: courseRows, error: courseError } = await db.from("courses").select("id").eq("grade", profile.grade).eq("published", true);
        if (courseError) {
          setMessage("تعذر تحديد كورسات صفك الدراسي: " + courseError.message);
          return;
        }
        const courseIds = (courseRows || []).map(course => course.id);
        quizQuery = courseIds.length
          ? quizQuery.or(`course_id.is.null,course_id.in.(${courseIds.join(",")})`)
          : quizQuery.is("course_id", null);
      } else {
        quizQuery = quizQuery.is("course_id", null);
      }
    }

    const [quizResult, attemptResult] = await Promise.all([
      quizQuery,
      db.from("quiz_attempts").select("id,quiz_id,score,submitted_at").eq("student_id", user.id).order("created_at", { ascending: false }).limit(50)
    ]);

    if (quizResult.error) {
      setMessage("تعذر تحميل الاختبارات: " + quizResult.error.message);
      return;
    }
    if (attemptResult.error) {
      setMessage("تم تحميل الاختبارات، لكن تعذر تحميل محاولاتك: " + attemptResult.error.message);
      setItems(quizResult.data || []);
      return;
    }

    setItems(quizResult.data || []);
    setAttempts(attemptResult.data || []);
    setMessage(quizResult.data?.length ? "" : "لا توجد اختبارات منشورة حتى الآن. ستظهر هنا فور نشر المدرس لها.");
  }, [db]);

  useEffect(() => {
    void load();
  }, [load]);

  async function startQuiz(quiz: Quiz) {
    setBusy(true);
    setMessage("جاري فتح الاختبار...");
    try {
      const { data, error } = await db.from("quiz_questions")
        .select("id,question_text,options,points")
        .eq("quiz_id", quiz.id)
        .order("sort_order", { ascending: true });

      if (error) {
        setMessage("تعذر تحميل الأسئلة: " + error.message);
        return;
      }
      if (!data?.length) {
        setMessage("هذا الاختبار لا يحتوي على أسئلة بعد.");
        return;
      }

      setActive(quiz);
      setQuestions(data as Question[]);
      setAnswers({});
      setLastScore(null);
      setMessage("");
    } catch {
      setMessage("حدث خطأ غير متوقع أثناء فتح الاختبار. حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }

  async function submitQuiz() {
    if (!active || busy) return;
    if (questions.some(question => answers[question.id] === undefined)) {
      setMessage("جاوب عن كل الأسئلة قبل التسليم.");
      return;
    }

    setBusy(true);
    setMessage("جاري تصحيح الاختبار وحفظ النتيجة...");
    try {
      // Submit through the database's atomic RPC. Direct student INSERTs into
      // quiz_attempts and quiz_answers are intentionally not granted.
      const payload = questions.map(question => ({
        question_id: question.id,
        selected_option: answers[question.id]
      }));
      const { data, error } = await db.rpc("submit_quiz_attempt", {
        p_quiz_id: active.id,
        p_answers: payload
      });

      if (error) {
        setMessage("تعذر تسليم الاختبار: " + error.message);
        return;
      }

      const score = Number((data as { score?: number } | null)?.score);
      if (!Number.isFinite(score)) {
        setMessage("تم استلام رد غير متوقع من نظام التصحيح. تواصل مع المدرس قبل إعادة المحاولة.");
        return;
      }

      setLastScore(score);
      setActive(null);
      setQuestions([]);
      setAnswers({});
      setMessage("تم تسليم الاختبار وتصحيحه بنجاح.");
      await load();
    } catch {
      setMessage("حدث خطأ أثناء تسليم الاختبار. تحقق من اتصال الإنترنت ثم حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-shell dashboard">
      <SiteHeader section="الاختبارات" />
      <section className="section">
        <p className="eyebrow">تدريب وقياس مستوى</p>
        <h1>اختباراتك</h1>
        {message && <p className="notice" role="status">{message}</p>}

        {lastScore !== null && (
          <article className="grade-card">
            <h2>نتيجتك: {lastScore}%</h2>
            <p>{lastScore >= 85 ? "ممتاز! استمر في التقدم." : lastScore >= 60 ? "أداء جيد، راجع النقاط التي تحتاج إلى تدريب." : "راجع الدروس وحاول مرة أخرى عند إتاحة اختبار جديد."}</p>
          </article>
        )}

        {active && (
          <section className="lesson-panel">
            <h2>{active.title}</h2>
            <p>{active.description}</p>
            <p className="muted">المدة المحددة: {active.duration_minutes || "غير محددة"} دقيقة</p>
            {questions.map((question, index) => (
              <article className="lesson-row" key={question.id}>
                <h3>{index + 1}. {question.question_text}</h3>
                {question.options.map((option, optionIndex) => (
                  <label key={optionIndex} style={{ display: "flex", gap: 10, alignItems: "center", padding: "8px 0" }}>
                    <input
                      type="radio"
                      name={question.id}
                      checked={answers[question.id] === optionIndex}
                      disabled={busy}
                      onChange={() => setAnswers(previous => ({ ...previous, [question.id]: optionIndex }))}
                    />
                    {option}
                  </label>
                ))}
              </article>
            ))}
            <button className="primary-button" disabled={busy} onClick={submitQuiz}>
              {busy ? "جاري التسليم..." : "تسليم الاختبار"}
            </button>
            <button className="logout" disabled={busy} onClick={() => {
              setActive(null);
              setQuestions([]);
              setAnswers({});
              setMessage("تم إلغاء المحاولة قبل التسليم.");
            }}>إلغاء</button>
          </section>
        )}

        {!active && (
          <div className="grade-grid">
            {items.map(quiz => (
              <article className="grade-card" key={quiz.id}>
                <span className="course-tag">اختبار منشور</span>
                <h3>{quiz.title}</h3>
                <p>{quiz.description}</p>
                <p className="muted">المدة: {quiz.duration_minutes || "غير محددة"} دقيقة</p>
                <button className="primary-button" disabled={busy} onClick={() => startQuiz(quiz)}>ابدأ الاختبار</button>
              </article>
            ))}
          </div>
        )}

        <section className="lesson-panel">
          <h2>محاولاتي السابقة</h2>
          {attempts.length === 0 ? <p>لم تسلّم أي اختبار بعد.</p> : attempts.filter(attempt => attempt.submitted_at).map(attempt => (
            <article className="lesson-row" key={attempt.id}>
              <b>{items.find(quiz => quiz.id === attempt.quiz_id)?.title || "اختبار"}</b>
              <p>النتيجة: {attempt.score ?? "قيد المراجعة"}{attempt.score !== null ? "%" : ""}</p>
              <small>{attempt.submitted_at ? new Date(attempt.submitted_at).toLocaleString("ar-EG") : ""}</small>
            </article>
          ))}
        </section>
      </section>
    </main>
  );
}
