import { BookOpen } from 'lucide-react'
export function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark">
        <BookOpen size={25} strokeWidth={1.6} />
      </span>
      <div>
        <strong>دبیرستان فاطمیه 1</strong>
        <span>سامانه کارنامه دانش‌آموزی</span>
      </div>
    </div>
  )
}
