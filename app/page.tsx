const grades = [
  { title: "الصف الأول الثانوي", detail: "ابدأ رحلتك في فهم أساسيات الأحياء", icon: "🧬", href: "/courses?grade=1" },
  { title: "الصف الثاني الثانوي", detail: "تابع الدروس والاختبارات الخاصة بصفك", icon: "🔬", href: "/courses?grade=2" },
  { title: "الصف الثالث الثانوي", detail: "راجع المنهج واستعد للامتحانات", icon: "🧪", href: "/courses?grade=3" },
];

const shortcuts = [
  { title: "الكورسات", description: "شاهد دروسك المنظمة", icon: "▶", href: "/courses", tone: "green" },
  { title: "الاختبارات", description: "اختبر فهمك وتابع نتيجتك", icon: "▤", href: "/quizzes", tone: "blue" },
  { title: "الواجبات", description: "حل واجباتك وأرسل إجاباتك", icon: "✓", href: "/assignments", tone: "gold" },
  { title: "لوحة المدرس", description: "إدارة محتوى المنصة", icon: "⚙", href: "/teacher", tone: "purple" },
];

export default function HomePage() {
  return (
    <main className="reference-home" dir="rtl">
      <header className="reference-header">
        <a className="reference-brand" href="/">
          <span className="brand-leaf">❧</span>
          <span><b>حسين يوسف للأحياء</b><small>معًا نحو التفوق والتميز</small></span>
        </a>
        <nav className="reference-nav" aria-label="القائمة الرئيسية">
          <a className="active" href="/">الرئيسية</a>
          <a href="/courses">الكورسات</a>
          <a href="/quizzes">الاختبارات</a>
          <a href="/assignments">الواجبات</a>
          <a href="#about">عن المنصة</a>
        </nav>
        <div className="reference-auth">
          <a className="outline-pill" href="/login?mode=signup">إنشاء حساب</a>
          <a className="solid-pill" href="/login">تسجيل الدخول</a>
        </div>
      </header>

      <div className="reference-layout">
        <aside className="reference-sidebar">
          <div className="sidebar-emblem">❧</div>
          <b>حسين يوسف للأحياء</b>
          <small>منصة تعليمية للمرحلة الثانوية</small>
          <div className="sidebar-rule" />
          <a className="selected" href="/">⌂ <span>الرئيسية</span></a>
          <a href="/courses">▣ <span>كورساتي</span></a>
          <a href="/quizzes">▤ <span>الاختبارات</span></a>
          <a href="/assignments">✓ <span>الواجبات</span></a>
          <a href="/login">♙ <span>حساب الطالب</span></a>
          <div className="sidebar-motto"><span>🎓</span><b>معًا نحو النجاح</b><small>خطوة بخطوة حتى التفوق</small></div>
        </aside>

        <div className="reference-main">
          <section className="reference-hero">
            <div className="hero-decoration dna-one">🧬</div>
            <div className="hero-decoration cell-one">✺</div>
            <div className="hero-content">
              <span className="hero-kicker">مرحبًا بك في منصة</span>
              <h1>حسين يوسف <strong>للأحياء</strong></h1>
              <p>معًا نحو التفوق والتميز</p>
              <div className="hero-points"><span>✓ شرح مبسط واحترافي</span><span>✓ اختبارات تفاعلية</span><span>✓ متابعة مستمرة</span></div>
              <a className="hero-cta" href="/courses">ابدأ الآن <span>▶</span></a>
            </div>
            <div className="hero-visual" aria-label="رموز علم الأحياء"><div className="hero-orbit">🧬</div><span className="floating-cell">✺</span><span className="floating-leaf">❧</span></div>
            <div className="hero-bottom-note">منصة متكاملة لتعلّم الأحياء بطريقة أسهل وأمتع</div>
          </section>

          <section className="quick-stats" aria-label="مميزات المنصة">
            <article><span className="stat-icon">🏆</span><div><small>هدفنا</small><b>التفوق والتميز</b></div></article>
            <article><span className="stat-icon">⭐</span><div><small>تجربتك</small><b>تعلم تفاعلي</b></div></article>
            <article><span className="stat-icon">✓</span><div><small>متابعتك</small><b>خطوة بخطوة</b></div></article>
            <article><span className="stat-icon">📚</span><div><small>محتواك</small><b>كل شيء في مكان واحد</b></div></article>
          </section>

          <section className="reference-section" id="courses">
            <div className="reference-section-heading"><div><small>ابدأ رحلتك التعليمية</small><h2>اختر صفك الدراسي</h2></div><a href="/courses">عرض الكورسات ←</a></div>
            <div className="reference-grade-grid">
              {grades.map((grade) => <article className="reference-grade-card" key={grade.title}><div className="grade-art">{grade.icon}</div><div className="grade-card-copy"><h3>{grade.title}</h3><p>{grade.detail}</p><a href={grade.href}>استكشف المحتوى <span>←</span></a></div></article>)}
            </div>
          </section>

          <section className="reference-section" id="features">
            <div className="reference-section-heading"><div><small>كل أدواتك التعليمية</small><h2>أقسام المنصة</h2></div></div>
            <div className="reference-shortcuts">
              {shortcuts.map((item) => <a className="reference-shortcut" href={item.href} key={item.title}><span className={`shortcut-icon ${item.tone}`}>{item.icon}</span><b>{item.title}</b><small>{item.description}</small><span className="shortcut-arrow">←</span></a>)}
            </div>
          </section>

          <section className="reference-promo" id="about"><div><small>رحلتك نحو التفوق تبدأ من هنا</small><h2>افهم الأحياء، وتدرّب، وحقق هدفك</h2><p>شرح منظم ومتابعة مستمرة تساعدك تتقدم بثقة.</p><a href="/login">انضم إلى المنصة الآن</a></div><div className="promo-art">🔬<span>🧬</span></div></section>
          <footer className="reference-footer">© {new Date().getFullYear()} حسين يوسف – منصة الأحياء</footer>
        </div>
      </div>
    </main>
  );
}
