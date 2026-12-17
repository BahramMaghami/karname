'use server'
import { createHash } from 'node:crypto'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { createSession, deleteSession, clearSessionCookie } from '@/lib/session'
import { normalizeDigits, validNationalId } from '@/lib/numbers'
export async function login(_previous: { error: string }, form: FormData) {
  await clearSessionCookie()
  const value = form.get('nationalId')
  const nationalId = typeof value === 'string' ? normalizeDigits(value) : ''
  if (!validNationalId(nationalId))
    return { error: 'کد ملی باید دقیقاً ۱۰ رقم باشد.' }
  try {
    const key = createHash('sha256').update(nationalId).digest('hex')
    const result = await db.$queryRaw<
      { count: number }[]
    >`INSERT INTO "LoginAttempt" ("key", "count", "expiresAt") VALUES (${key}, 1, NOW() + INTERVAL '15 minutes') ON CONFLICT ("key") DO UPDATE SET "count" = CASE WHEN "LoginAttempt"."expiresAt" < NOW() THEN 1 ELSE "LoginAttempt"."count" + 1 END, "expiresAt" = CASE WHEN "LoginAttempt"."expiresAt" < NOW() THEN NOW() + INTERVAL '15 minutes' ELSE "LoginAttempt"."expiresAt" END RETURNING "count"`
    if (result[0].count > 10)
      return {
        error:
          'تعداد تلاش‌ها بیش از حد مجاز است. ۱۵ دقیقه دیگر دوباره تلاش کنید.',
      }
    const student = await db.student.findUnique({
      where: { nationalId },
      select: { id: true },
    })
    if (!student)
      return {
        error:
          'اطلاعات ورود پیدا نشد. کد ملی را بررسی کنید یا با مدرسه تماس بگیرید.',
      }
    await createSession(student.id)
  } catch {
    return {
      error: 'ارتباط با سامانه برقرار نشد. لطفاً کمی بعد دوباره تلاش کنید.',
    }
  }
  redirect('/report')
}
export async function logout() {
  await deleteSession()
  redirect('/')
}
