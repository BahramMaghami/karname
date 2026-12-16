import 'dotenv/config'
import { readStudents } from '../lib/import-students'
import { PrismaClient } from '../generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
async function main() {
  const args = process.argv.slice(2)
  const file = args.find((arg) => !arg.startsWith('--'))
  if (!file)
    throw new Error(
      'Usage: npm run db:seed -- "path/to/students.xlsx" [--dry-run]',
    )
  const students = await readStudents(file)
  console.log(
    `Validated ${students.length} students and ${students.reduce((n, s) => n + s.grades.length, 0)} grades. No personal data printed.`,
  )
  if (args.includes('--dry-run')) return
  const db = new PrismaClient({
    adapter: new PrismaPg({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 10000,
    }),
  })
  try {
    await db.$transaction(
      async (tx) => {
        for (const { grades, ...data } of students) {
          const student = await tx.student.upsert({
            where: { nationalId: data.nationalId },
            create: data,
            update: { fullName: data.fullName },
          })
          await tx.grade.deleteMany({ where: { studentId: student.id } })
          await tx.grade.createMany({
            data: grades.map((g) => ({ ...g, studentId: student.id })),
          })
        }
      },
      { maxWait: 20000, timeout: 120000 },
    )
    console.log(
      'Import complete. Students absent from this file were preserved.',
    )
  } finally {
    await db.$disconnect()
  }
}
main().catch((error) => {
  console.error(
    error instanceof Error
      ? error.message.replace(/postgres(?:ql)?:\/\/[^\s]+/g, '[redacted]')
      : 'Import failed',
  )
  process.exitCode = 1
})
