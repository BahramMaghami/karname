import ExcelJS from 'exceljs'
import { normalizeDigits, validNationalId } from './numbers'
export type ImportedStudent = {
  nationalId: string
  fullName: string
  grades: { subject: string; score: string; position: number }[]
}
const clean = (s: string) =>
  s
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\s\u200c]+/g, ' ')
    .trim()
function text(cell: ExcelJS.Cell): string {
  const value = cell.value
  if (value === null || value === undefined) return ''
  if (typeof value === 'object' && 'error' in value)
    throw new Error(`Excel error at ${cell.address}`)
  if (
    typeof value === 'object' &&
    ('formula' in value || 'sharedFormula' in value)
  ) {
    if (value.result === undefined)
      throw new Error(`Formula without a saved result at ${cell.address}`)
    return clean(String(value.result))
  }
  return clean(cell.text)
}
export async function readStudents(file: string): Promise<ImportedStudent[]> {
  const book = new ExcelJS.Workbook()
  await book.xlsx.readFile(file)
  const students: ImportedStudent[] = []
  const seen = new Set<string>()
  for (const sheet of book.worksheets) {
    if (sheet.actualRowCount === 0) continue
    let headerRow = 0
    let idCol = 0
    let nameCol = 0
    for (let r = 1; r <= Math.min(sheet.rowCount, 20); r++) {
      sheet.getRow(r).eachCell((cell, col) => {
        const label = text(cell).replace(/ /g, '')
        if (label === 'کدملی') {
          headerRow = r
          idCol = col
        }
      })
      if (headerRow) break
    }
    if (!headerRow)
      throw new Error(`Sheet ${sheet.name}: national ID header not found`)
    const subjects: { col: number; subject: string; position: number }[] = []
    sheet.getRow(headerRow).eachCell((cell, col) => {
      const title = text(cell)
      const compact = title.replace(/ /g, '')
      if (compact === 'نامونامخانوادگی') nameCol = col
      else if (col !== idCol && compact !== 'ردیف' && title)
        subjects.push({ col, subject: title, position: 0 })
    })
    if (!nameCol || !subjects.length)
      throw new Error(`Sheet ${sheet.name}: missing name or subject columns`)
    subjects
      .sort((a, b) => b.col - a.col)
      .forEach((s, i) => {
        s.position = i
      })
    if (new Set(subjects.map((s) => s.subject)).size !== subjects.length)
      throw new Error('Duplicate subject columns')
    for (let r = headerRow + 1; r <= sheet.rowCount; r++) {
      const row = sheet.getRow(r)
      if (
        !row.hasValues ||
        row.values.toString().replace(/,/g, '').trim() === ''
      )
        continue
      const idCell = row.getCell(idCol)
      let nationalId = normalizeDigits(text(idCell))
      if (
        typeof idCell.value === 'number' &&
        Number.isInteger(idCell.value) &&
        idCell.value >= 0
      )
        nationalId = String(idCell.value).padStart(10, '0')
      const fullName = text(row.getCell(nameCol))
      if (!validNationalId(nationalId) || !fullName)
        throw new Error(
          `Sheet ${sheet.name}, row ${r}: invalid national ID or missing name`,
        )
      if (seen.has(nationalId))
        throw new Error(`Sheet ${sheet.name}, row ${r}: duplicate student`)
      seen.add(nationalId)
      const grades = subjects.map(({ col, subject, position }) => {
        const raw = normalizeDigits(text(row.getCell(col))).replace(/٫/g, '.')
        if (!raw || /^[-_–—−]+$/.test(raw)) return { subject, score: '_', position }
        const score = Number(raw)
        if (
          !raw ||
          !/^\d+(\.\d{1,2})?$/.test(raw) ||
          !Number.isFinite(score) ||
          score < 0 ||
          score > 20
        )
          throw new Error(
            `Sheet ${sheet.name}, row ${r}, column ${col}: grade must be 0–20 (up to 2 decimals)`,
          )
        return { subject, score: String(score), position }
      })
      students.push({ nationalId, fullName, grades })
    }
  }
  if (!students.length) throw new Error('No student rows found')
  return students
}
