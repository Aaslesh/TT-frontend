import { describe, it, expect } from 'vitest'
import { loginSchema, registerSchema } from '@/features/auth/schemas/auth.schema'

describe('Auth Validation Schemas', () => {
  it('loginSchema validates proper email and non-empty password', () => {
    const valid = loginSchema.safeParse({
      email: 'admin@taskmanager.com',
      password: 'Password123!',
    })
    expect(valid.success).toBe(true)

    const invalid = loginSchema.safeParse({
      email: 'not-an-email',
      password: '',
    })
    expect(invalid.success).toBe(false)
  })

  it('registerSchema rejects passwords without digits or uppercase', () => {
    const invalid = registerSchema.safeParse({
      name: 'John',
      email: 'john@example.com',
      password: 'password',
      confirmPassword: 'password',
    })
    expect(invalid.success).toBe(false)
  })

  it('registerSchema rejects mismatched confirm passwords', () => {
    const mismatched = registerSchema.safeParse({
      name: 'John',
      email: 'john@example.com',
      password: 'Password123!',
      confirmPassword: 'DifferentPassword123!',
    })
    expect(mismatched.success).toBe(false)
  })
})

