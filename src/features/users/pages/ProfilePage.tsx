import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { User, Mail, Shield, Calendar, Loader2, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/authStore'
import { authApi } from '@/features/auth/api/auth.api'
import { getApiErrorMessage } from '@/lib/utils'
import { toast } from 'sonner'

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
})

type ProfileFormData = z.infer<typeof profileSchema>

export function ProfilePage() {
  const { user, setUser } = useAuthStore()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const displayName = user?.name || user?.fullName || ''

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    values: {
      name: displayName,
      email: user?.email || '',
    },
  })

  const onSubmit = async (data: ProfileFormData) => {
    setIsSubmitting(true)
    try {
      const updatedUser = await authApi.updateProfile({
        name: data.name,
        email: data.email,
      })
      setUser({
        ...user,
        ...updatedUser,
        fullName: updatedUser.name || updatedUser.fullName,
      })
      toast.success('Profile updated successfully!')
    } catch (err: any) {
      const msg = getApiErrorMessage(err, 'Failed to update profile.')
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground text-sm">
          Manage your personal profile and account credentials.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Details Card */}
        <Card className="md:col-span-1 border-border/80">
          <CardHeader>
            <CardTitle className="text-base">Identity & Role</CardTitle>
            <CardDescription className="text-xs">Your system access tier</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-base">
                {(displayName || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="font-semibold truncate">{displayName || 'User'}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>

            <div className="border-t pt-3 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5" /> Role
                </span>
                <Badge variant={user?.role === 'ADMIN' ? 'default' : 'secondary'} className="text-[10px]">
                  {user?.role}
                </Badge>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Status
                </span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  {user?.active ? 'Active' : 'Deactivated'}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> User ID
                </span>
                <span className="font-mono text-muted-foreground">#{user?.id}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Edit Form Card */}
        <Card className="md:col-span-2 border-border/80">
          <CardHeader>
            <CardTitle className="text-base">Personal Information</CardTitle>
            <CardDescription className="text-xs">
              Update the name and contact email attached to your account.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    disabled={isSubmitting}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'prof-name-error' : undefined}
                    {...register('name')}
                    className="pl-9"
                  />
                </div>
                {errors.name && (
                  <p id="prof-name-error" className="text-xs text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    disabled={isSubmitting}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'prof-email-error' : undefined}
                    {...register('email')}
                    className="pl-9"
                  />
                </div>
                {errors.email && (
                  <p id="prof-email-error" className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>
            </CardContent>

            <CardFooter className="flex justify-end border-t pt-4">
              <Button type="submit" disabled={isSubmitting || !isDirty} size="sm">
                {isSubmitting && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
                Save Changes
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}
