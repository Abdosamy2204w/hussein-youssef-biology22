const grades = [
  { title: "الصف الأول الثانوي", detail: "ابدأ رحلتك في فهم أساسيات الأحياء", icon: "🧬" },
  { title: "الصف الثاني الثانوي", detail: "تابع الدروس والاختبارات الخاصة بصفك", icon: "🔬" },
  { title: "الصف الثالث الثانوي", detail: "راجع المنهج واستعد للامتحانات", icon: "🧪" },
];

export default function HomePage() {
  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/">حسين يوسف <span>منصة الأحياء</span></a>
        <nav aria-label="القائمة الرئيسية">
          <a href="#courses">الكورسات</a>
          <a href="#features">مميزات المنصة</a>
          <a className="login-link" href="/login">تسجيل الدخول</a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">منصة تعليمية للمرحلة الثانوية</p>
          <h1>الأحياء أسهل<br /><span>لما تفهمها صح</span></h1>
          <p className="hero-description">شرح منظم، تدريبات، واختبارات تساعدك تتابع تقدمك خطوة بخطوة.</p>
          <a className="primary-button" href="#courses">اكتشف كورساتك</a>
        </div>
        <div className="hero-art" aria-hidden="true"><span>🧬</span><small>LEARN • PRACTICE • EXCEL</small></div>
      </section>

      <section id="courses" className="section">
        <div className="section-heading">
          <p className="eyebrow">اختار مرحلتك</p>
          <h2>ابدأ من صفك الدراسي</h2>
        </div>
        <div className="grade-grid">
          {grades.map((grade) => (
            <article className="grade-card" key={grade.title}>
              <div className="grade-icon" aria-hidden="true">{grade.icon}</div>
              <h3>{grade.title}</h3>
              <p>{grade.detail}</p>
              <a href="/courses">عرض الكورسات <span aria-hidden="true">←</span></a>
            </article>
          ))}
        </div>
      </section>

      <section id="features" className="features">
        <div><strong>01</strong><h3>شرح منظم</h3><p>الدروس مرتبة في وحدات واضحة.</p></div>
        <div><strong>02</strong><h3>اختبارات وتدريبات</h3><p>تدرّب وتابع مستواك بعد كل درس.</p></div>
        <div><strong>03</strong><h3>متابعة مستمرة</h3><p>مكان واحد للكورسات والواجبات والنتائج.</p></div>
      </section>
      <footer>© {new Date().getFullYear()} حسين يوسف – منصة الأحياء</footer>
    </main>
  );
}
