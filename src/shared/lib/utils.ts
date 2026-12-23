import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function percent(part: number, whole: number) {
  return whole ? Math.round((part / whole) * 100) : 0
}
