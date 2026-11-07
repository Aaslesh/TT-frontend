import { describe, it, expect } from 'vitest'
import { cn, formatDate, formatDateTime, getApiErrorMessage } from '@/lib/utils'

describe('Utility Functions', () => {
  it('cn() merges tailwind classes properly', () => {
    const result = cn('px-2 py-1', 'px-4', { 'bg-red-500': true, 'bg-blue-500': false })
    expect(result).toBe('py-1 px-4 bg-red-500')
  })

  it('formatDate() formats ISO dates to readable string', () => {
    expect(formatDate('2026-11-20')).toContain('2026')
    expect(formatDate(null)).toBe('No date')
  })

  it('formatDateTime() handles valid and empty dates', () => {
    expect(formatDateTime(null)).toBe('')
    expect(formatDateTime('2026-11-02T17:50:00Z')).toContain('2026')
  })

  it('getApiErrorMessage() extracts Spring Boot validation field error', () => {
    const error = {
      response: {
        data: {
          success: false,
          message: 'Validation failed',
          errors: [
            { field: 'name', message: 'Name is required' },
            { field: 'email', message: 'Email must be valid' },
          ],
        },
      },
    }
    const message = getApiErrorMessage(error)
    expect(message).toBe('Name is required. Email must be valid')
  })

  it('getApiErrorMessage() falls back to data.message or default string', () => {
    const errorWithMessage = {
      response: {
        data: {
          message: 'Account has been deactivated',
        },
      },
    }
    expect(getApiErrorMessage(errorWithMessage)).toBe('Account has been deactivated')

    const emptyError = {}
    expect(getApiErrorMessage(emptyError, 'Custom fallback')).toBe('Custom fallback')
  })
})
