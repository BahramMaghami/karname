"use client";
export default function ErrorPage({ reset }: { reset: () => void }) { return <main className="error-page"><h1>ارتباط با سامانه برقرار نشد</h1><p>لطفاً کمی بعد دوباره تلاش کنید.</p><button className="primary-button" onClick={reset}>تلاش دوباره</button></main>; }
