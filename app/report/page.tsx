import { redirect } from 'next/navigation'
import { BookOpen, GraduationCap, LogOut, Sparkles } from 'lucide-react'
import { currentStudent } from '@/lib/session'
import { faNumber } from '@/lib/numbers'
import { Brand } from '@/components/brand'
import { PrintButton } from '@/components/print-button'
import { logout } from '@/app/actions'
export default async function ReportPage() {
  const student = await currentStudent()
  if (!student) redirect('/')
  const grades = student.grades
  const scoredGrades = grades.filter(g => g.score !== "_")
  const average = scoredGrades.length
    ? scoredGrades.reduce((sum, g) => sum + Number(g.score), 0) / scoredGrades.length
    : null
  return (
    <main className="report-shell">
      <header className="report-header">
        <Brand />
        <form action={logout}>
          <button className="logout-button">
            <LogOut size={17} /> خروج از حساب
          </button>
        </form>
      </header>
      <div className="report-content">
        <section className="welcome">
          <div>
            <div className="eyebrow">
              <span /> کارنامه دانش‌آموزی
            </div>
            <h1>{student.fullName}، سلام!</h1>
            <p>این‌جا نتیجهٔ تلاش‌های شماست. مسیر یادگیری ادامه دارد.</p>
          </div>
          <div className="welcome-icon">
            <GraduationCap size={42} strokeWidth={1.4} />
          </div>
        </section>
        <section className="summary-grid" aria-label="خلاصه کارنامه">
          <div className="summary-card identity">
            <span className="summary-icon">
              <GraduationCap />
            </span>
            <div>
              <span className="muted">نام و نام خانوادگی</span>
              <strong>{student.fullName}</strong>
            </div>
          </div>
          <div className="summary-card">
            <span className="muted">تعداد درس‌ها</span>
            <strong>
              {faNumber(grades.length)} <small>درس</small>
            </strong>
          </div>
          <div className="summary-card average">
            <span>میانگین ساده نمرات</span>
            <strong>
              {average === null ? '_' : faNumber(average)} <small>از ۲۰</small>
            </strong>
          </div>
        </section>
        <section className="report-card">
          <div className="table-heading">
            <div>
              <h2>
                <BookOpen size={21} /> کارنامه تحصیلی
              </h2>
              <p>نمره‌های ثبت‌شده توسط مدرسه فاطمیه</p>
            </div>
            <PrintButton />
          </div>
          {grades.length ? (
            <div className="table-scroll">
              <table>
                <caption className="sr-only">
                  نمرات درسی {student.fullName}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">ردیف</th>
                    <th scope="col">عنوان درس</th>
                    <th scope="col">نمره</th>
                    <th scope="col">از مجموع</th>
                  </tr>
                </thead>
                <tbody>
                  {grades.map((grade, i) => (
                    <tr key={grade.id}>
                      <td className="row-number">{faNumber(i + 1)}</td>
                      <th scope="row">{grade.subject}</th>
                      <td>
                        <span className="score">
                          {grade.score === '_' ? '_' : faNumber(Number(grade.score))}
                        </span>
                      </td>
                      <td className="muted">۲۰</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}>میانگین ساده نمرات</td>
                    <td>{average === null ? '_' : faNumber(average)}</td>
                    <td>۲۰</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <BookOpen size={35} />
              <h3>کارنامه شما هنوز آماده نیست</h3>
              <p>
                پس از ثبت نمره‌ها توسط مدرسه، کارنامه در همین صفحه نمایش داده
                می‌شود.
              </p>
            </div>
          )}
          <div className="table-note">
            در صورت مشاهدهٔ مغایرت در نمره‌ها، با دفتر مدرسه تماس بگیرید.
          </div>
        </section>
        <div className="encouragement">
          <Sparkles size={19} />
          <p>هر نمره، بخشی از مسیر است؛ یادگیری شما ادامه دارد.</p>
        </div>
        <footer>
          مدرسه فاطمیه <span>•</span> سامانه کارنامه دانش‌آموزی
          <p className="designer-credit">
            طراح سایت: <a href="https://bahrammaghami.com/fa">B.M</a>
          </p>
        </footer>
      </div>
    </main>
  )
}
