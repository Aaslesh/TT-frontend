import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return 'No date'
  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date)
  } catch {
    return dateString
  }
}

export function formatDateTime(dateString?: string | null): string {
  if (!dateString) return ''
  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  } catch {
    return dateString
  }
}

export function getApiErrorMessage(error: any, fallback = 'An unexpected error occurred'): string {
  if (!error) return fallback
  const data = error.response?.data
  if (!data) return error.message || fallback

  // Check Spring Boot validation field errors: List<FieldErrorItem> errors
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    const messages = data.errors
      .map((e: any) => e.message || (e.field ? `${e.field} is invalid` : null))
      .filter(Boolean)
    if (messages.length > 0) return messages.join('. ')
  }

  // Check alternative validationErrors property
  if (Array.isArray(data.validationErrors) && data.validationErrors.length > 0) {
    const messages = data.validationErrors
      .map((e: any) => e.message || (e.field ? `${e.field} is invalid` : null))
      .filter(Boolean)
    if (messages.length > 0) return messages.join('. ')
  }

  return data.message || error.message || fallback
}
