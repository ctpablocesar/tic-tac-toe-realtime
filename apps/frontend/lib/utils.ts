import { twMerge } from 'tailwind-merge'

export function cn(...inputs: (string | undefined | null | false | 0)[]) {
  return twMerge(inputs.filter(Boolean).join(' '))
}
