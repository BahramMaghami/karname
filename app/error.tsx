"use client";
import { logout } from "@/app/actions";
export default function ErrorPage({ reset }: { reset: () => void }) {
 return <main className="error-page"><h1>ارتباط با سامانه برقرار نشد</h1><p>لطفاً کمی بعد دوباره تلاش کنید.</p><button className="primary-button" onClick={reset}>تلاش دوباره</button><form action={logout}><button className="secondary-button">بازگشت به صفحه ورود</button></form></main>;
}
