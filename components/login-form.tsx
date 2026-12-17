'use client'
import { useActionState } from 'react'
import { ArrowLeft, IdCard, LoaderCircle, LockKeyhole } from 'lucide-react'
import { login } from '@/app/actions'
export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: '' })
  return (
    <form action={action} className="login-form">
      <label htmlFor="nationalId">کد ملی دانش‌آموز</label>
      <div className="input-wrap">
        <IdCard size={21} />
        <input
          id="nationalId"
          name="nationalId"
          type="text"
          inputMode="numeric"
          autoComplete="username"
          maxLength={10}
          required
          placeholder="کد ملی ۱۰ رقمی"
          aria-describedby={state.error ? 'login-error' : 'input-help'}
          aria-invalid={!!state.error}
        />
      </div>
      <p id="input-help" className="field-help">
        کد ملی را بدون فاصله و خط تیره وارد کنید.
      </p>
      {state.error && (
        <p id="login-error" className="error-message" role="alert">
          {state.error}
        </p>
      )}
      <button className="primary-button" disabled={pending}>
        {pending ? (
          <>
            <LoaderCircle className="spin" size={19} /> در حال بررسی…
          </>
        ) : (
          <>
            مشاهده کارنامه <ArrowLeft size={20} />
          </>
        )}
      </button>
      <p className="privacy">
        <LockKeyhole size={15} /> دسترسی به کارنامه فقط پس از ورود امکان‌پذیر
        است.
      </p>
    </form>
  )
}
