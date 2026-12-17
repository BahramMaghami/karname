'use client'
import { Printer } from 'lucide-react'
export function PrintButton() {
  return (
    <button className="secondary-button" onClick={() => window.print()}>
      <Printer size={17} /> چاپ کارنامه
    </button>
  )
}
