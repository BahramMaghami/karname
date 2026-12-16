import { redirect } from 'next/navigation'
import {
  ArrowUpLeft,
  BookOpen,
  Check,
  GraduationCap,
  Sparkles,
} from 'lucide-react'
import { currentStudent } from '@/lib/session'
import { Brand } from '@/components/brand'
import { LoginForm } from '@/components/login-form'
export default async function LoginPage() {
  if (await currentStudent()) redirect('/report')
  return (
    <main className="login-shell">
      <section className="login-panel">
        <header>
          <Brand />
          <span className="school-badge">
            <span /> همراه مسیر یادگیری
          </span>
        </header>
        <div className="login-content">
          <div className="eyebrow">
            <span /> پنجره‌ای به پیشرفت شما
          </div>
          <h1>
            سلام، خوش آمدید<span className="greeting-dot">.</span>
          </h1>
          <p className="intro">
            برای دیدن نتیجهٔ تلاش‌هایتان،
            <br />
            کد ملی خود را وارد کنید.
          </p>
          <LoginForm />
          <div className="help-box">
            <span className="help-icon">؟</span>
            <p>
              <strong>برای ورود به راهنمایی نیاز دارید؟</strong>
              <br />
              اگر اطلاعات شما ثبت نشده، با دفتر مدرسه تماس بگیرید.
            </p>
          </div>
        </div>
        <footer>
          مدرسه فاطمیه <span>•</span> هر روز، یک قدم به آینده نزدیک‌تر
          <p className="designer-credit">
            طراح سایت: <a href="https://bahrammaghami.com/fa">بهرام مقامی</a>
          </p>
        </footer>
      </section>
      <aside className="story-panel">
        <div className="story-top">
          <span>یادگیری، آغاز یک مسیر روشن</span>
          <Sparkles size={21} />
        </div>
        <div className="orbit orbit-one" />
        <div className="orbit orbit-two" />
        <div className="story-content">
          <span className="story-kicker">برای فردایی که می‌سازید</span>
          <h2>
            هر تلاش کوچک،
            <br />
            یک قدم <em>بزرگ‌تر.</em>
          </h2>
          <p>
            اینجا می‌توانید حاصل تلاش و یادگیری خود را ببینید؛
            <br />و با انگیزه‌ای تازه، قدم بعدی را بردارید.
          </p>
          <div className="illustration" aria-hidden="true">
            <div className="float-star">
              <Sparkles size={24} />
            </div>
            <div className="mini-card">
              <div className="mini-head">
                <span className="mini-icon">
                  <GraduationCap size={24} />
                </span>
                <div>
                  <strong>مسیر پیشرفت من</strong>
                  <span>هر قدم، فرصتی برای رشد</span>
                </div>
                <ArrowUpLeft size={19} />
              </div>
              <div className="chart">
                <i style={{ height: '32%' }} />
                <i style={{ height: '47%' }} />
                <i style={{ height: '42%' }} />
                <i style={{ height: '65%' }} />
                <i style={{ height: '79%' }} />
                <i style={{ height: '100%' }} />
              </div>
              <div className="mini-bottom">
                <span>
                  <span className="live-dot" /> یادگیری ادامه دارد
                </span>
                <BookOpen size={17} />
              </div>
            </div>
            <div className="float-label">
              <span>
                <Check size={16} />
              </span>{' '}
              آینده از همین‌جا شروع می‌شود
            </div>
          </div>
        </div>
        <div className="story-bottom">
          <span className="bottom-line" />
          <span>با هم یاد می‌گیریم، با هم رشد می‌کنیم.</span>
          <span className="bottom-line" />
        </div>
      </aside>
    </main>
  )
}
