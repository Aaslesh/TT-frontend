import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  UserPlus,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { adminUsersApi, type CreateUserPayload } from '../api/adminUsers.api'
import type { Role } from '@/types/api'
import { useAuthStore } from '@/stores/authStore'
import { toast } from 'sonner'
import { formatDate, getApiErrorMessage } from '@/lib/utils'

export function AdminUsersPage() {
  const queryClient = useQueryClient()
  const { user: currentUser } = useAuthStore()
  const [roleFilter, setRoleFilter] = useState<Role | undefined>(undefined)
  const [page, setPage] = useState(0)

  // Create User Modal
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('USER')

  // Deactivate User Confirmation
  const [userToDeactivate, setUserToDeactivate] = useState<{ id: number; name: string } | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', { page, role: roleFilter }],
    queryFn: () => adminUsersApi.getUsers({ page, size: 10, role: roleFilter }),
  })

  // Create User Mutation
  const createUserMutation = useMutation({
    mutationFn: (payload: CreateUserPayload) => adminUsersApi.createUser(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      queryClient.invalidateQueries({ queryKey: ['admin-users-lookup'] })
      toast.success('User account created successfully')
      setCreateModalOpen(false)
      setName('')
      setEmail('')
      setPassword('')
      setRole('USER')
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Failed to create user.'))
    },
  })

  // Role Mutation
  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, newRole }: { userId: number; newRole: Role }) =>
      adminUsersApi.updateRole(userId, newRole),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      toast.success('User role updated')
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Failed to update role.'))
    },
  })

  // Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ userId, active }: { userId: number; active: boolean }) =>
      adminUsersApi.updateStatus(userId, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      setUserToDeactivate(null)
      toast.success('User status updated')
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Failed to update status.'))
    },
  })

  const users = data?.content || []

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !password) {
      toast.error('All fields are required.')
      return
    }
    createUserMutation.mutate({ name: name.trim(), email: email.trim(), password, role })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground text-sm">
            Administrator controls for organization users, permissions, and roles.
          </p>
        </div>

        <Button onClick={() => setCreateModalOpen(true)} className="gap-2 shrink-0">
          <UserPlus className="h-4 w-4" /> Add User
        </Button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex items-center gap-2">
        <select
          aria-label="Filter users by role"
          value={roleFilter || ''}
          onChange={(e) => {
            setRoleFilter((e.target.value as Role) || undefined)
            setPage(0)
          }}
          className="h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Admin Only</option>
          <option value="USER">User Only</option>
        </select>
      </div>

      {/* Users Table */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : (
        <Card className="border-border/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs" aria-label="Organization Users Directory">
              <thead className="bg-muted/40 border-b text-muted-foreground uppercase font-medium">
                <tr>
                  <th scope="col" className="px-4 py-3">User</th>
                  <th scope="col" className="px-4 py-3">Email</th>
                  <th scope="col" className="px-4 py-3">Role</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Created</th>
                  <th scope="col" className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => {
                  const userName = u.name || u.fullName || 'User'
                  const isSelf = currentUser?.id === u.id

                  return (
                    <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs">
                            {userName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold text-foreground">{userName}</span>
                            {isSelf && (
                              <span className="ml-1.5 text-[10px] text-muted-foreground font-normal">(You)</span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-muted-foreground">{u.email}</td>

                      <td className="px-4 py-3">
                        <select
                          aria-label={`Change role for ${userName}`}
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) =>
                            updateRoleMutation.mutate({
                              userId: u.id,
                              newRole: e.target.value as Role,
                            })
                          }
                          className="h-7 text-xs rounded border border-input bg-transparent px-1.5 focus:ring-1 disabled:opacity-60 cursor-pointer"
                        >
                          <option value="USER" className="bg-popover text-popover-foreground">USER</option>
                          <option value="ADMIN" className="bg-popover text-popover-foreground">ADMIN</option>
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        <Badge
                          variant={u.active ? 'success' : 'secondary'}
                          className="text-[10px] gap-1"
                        >
                          {u.active ? (
                            <>
                              <CheckCircle2 className="h-2.5 w-2.5" /> Active
                            </>
                          ) : (
                            <>
                              <XCircle className="h-2.5 w-2.5" /> Deactivated
                            </>
                          )}
                        </Badge>
                      </td>

                      <td className="px-4 py-3 text-muted-foreground">{formatDate(u.createdAt)}</td>

                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          disabled={isSelf || updateStatusMutation.isPending}
                          title={isSelf ? 'Cannot deactivate your own account' : undefined}
                          onClick={() => {
                            if (u.active) {
                              setUserToDeactivate({ id: u.id, name: userName })
                            } else {
                              updateStatusMutation.mutate({ userId: u.id, active: true })
                            }
                          }}
                        >
                          {u.active ? 'Deactivate' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
          <span>
            Page {data.pageNumber + 1} of {data.totalPages} ({data.totalElements} users)
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={data.pageNumber === 0}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={data.last}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>
              Create a new user account with explicit permissions.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="u-name">Full Name *</Label>
              <Input
                id="u-name"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={createUserMutation.isPending}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="u-email">Email Address *</Label>
              <Input
                id="u-email"
                type="email"
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={createUserMutation.isPending}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="u-pass">Temporary Password *</Label>
              <Input
                id="u-pass"
                type="password"
                placeholder="Min 8 chars, 1 uppercase, 1 digit"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={createUserMutation.isPending}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="u-role">System Role *</Label>
              <select
                id="u-role"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                disabled={createUserMutation.isPending}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="USER" className="bg-popover text-popover-foreground">USER (Standard Member)</option>
                <option value="ADMIN" className="bg-popover text-popover-foreground">ADMIN (Administrator)</option>
              </select>
            </div>

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCreateModalOpen(false)}
                disabled={createUserMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={createUserMutation.isPending}>
                {createUserMutation.isPending && (
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                )}
                Create Account
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Deactivate User Confirmation Dialog */}
      <ConfirmDialog
        open={userToDeactivate !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setUserToDeactivate(null)
        }}
        title="Deactivate User Account"
        description={`Are you sure you want to deactivate "${userToDeactivate?.name}"? Deactivated users will immediately lose access to sign in or perform actions.`}
        confirmText="Deactivate User"
        variant="destructive"
        onConfirm={() => {
          if (userToDeactivate) {
            updateStatusMutation.mutate({ userId: userToDeactivate.id, active: false })
          }
        }}
        isPending={updateStatusMutation.isPending}
      />
    </div>
  )
}
