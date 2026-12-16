export function normalizeDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .trim()
}
export function validNationalId(value: string) {
  return /^[0-9]{10}$/.test(value)
}
export const faNumber = (n: number) =>
  new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 }).format(n)
