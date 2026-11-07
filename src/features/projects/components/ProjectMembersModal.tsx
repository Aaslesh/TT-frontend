import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Users, UserPlus, Trash2, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { projectsApi } from '../api/projects.api'
import { adminUsersApi } from '@/features/users/api/adminUsers.api'
import { useAuthStore } from '@/stores/authStore'
import { getApiErrorMessage } from '@/lib/utils'
import { toast } from 'sonner'

interface ProjectMembersModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: number
  projectName: string
}

export function ProjectMembersModal({
  open,
  onOpenChange,
  projectId,
  projectName,
}: ProjectMembersModalProps) {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const isAdmin = user?.role === 'ADMIN'

  const [newUserId, setNewUserId] = useState('')
  const [memberToRemove, setMemberToRemove] = useState<{ id: number; name: string } | null>(null)

  const { data: members, isLoading } = useQuery({
    queryKey: ['project-members', projectId],
    queryFn: () => projectsApi.getMembers(projectId),
    enabled: open && !!projectId,
  })

  // Optionally fetch directory users if Admin to populate quick dropdown
  const { data: allUsersData } = useQuery({
    queryKey: ['admin-users-lookup'],
    queryFn: () => adminUsersApi.getUsers({ size: 100 }),
    enabled: open && isAdmin,
  })

  const addMemberMutation = useMutation({
    mutationFn: (userId: number) => projectsApi.addMember(projectId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-members', projectId] })
      toast.success('Member added to project successfully')
      setNewUserId('')
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Failed to add member to project.'))
    },
  })

  const removeMemberMutation = useMutation({
    mutationFn: (userId: number) => projectsApi.removeMember(projectId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-members', projectId] })
      toast.success('Member removed from project')
      setMemberToRemove(null)
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Cannot remove member with active tasks.'))
    },
  })

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const id = parseInt(newUserId, 10)
    if (isNaN(id) || id <= 0) {
      toast.error('Please enter or select a valid User ID.')
      return
    }
    addMemberMutation.mutate(id)
  }

  // Filter out users already in project
  const existingMemberUserIds = new Set(members?.map((m) => m.user?.id || m.userId))
  const candidateUsers = (allUsersData?.content || []).filter(
    (u) => !existingMemberUserIds.has(u.id)
  )

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <DialogTitle>Project Members</DialogTitle>
            </div>
            <DialogDescription>
              Manage team members collaborating on <span className="font-semibold text-foreground">{projectName}</span>.
            </DialogDescription>
          </DialogHeader>

          {/* Add Member Form (Admin Only) */}
          {isAdmin && (
            <form onSubmit={handleAdd} className="space-y-2 pt-1 pb-3 border-b">
              {candidateUsers.length > 0 && (
                <div className="space-y-1">
                  <label htmlFor="user-select" className="text-xs text-muted-foreground font-medium">
                    Quick Select User
                  </label>
                  <select
                    id="user-select"
                    value={newUserId}
                    onChange={(e) => setNewUserId(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="" className="bg-popover text-popover-foreground">Select a team member...</option>
                    {candidateUsers.map((u) => (
                      <option key={u.id} value={String(u.id)} className="bg-popover text-popover-foreground">
                        {u.name || u.fullName || 'User'} ({u.email}) — ID #{u.id}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-2">
                <Input
                  type="number"
                  aria-label="User ID to add"
                  placeholder="Or enter User ID (e.g. 2)"
                  value={newUserId}
                  onChange={(e) => setNewUserId(e.target.value)}
                  disabled={addMemberMutation.isPending}
                  className="h-9 text-xs"
                />
                <Button type="submit" size="sm" disabled={addMemberMutation.isPending || !newUserId} className="gap-1.5 shrink-0">
                  {addMemberMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserPlus className="h-4 w-4" />
                  )}
                  Add
                </Button>
              </div>
            </form>
          )}

          {/* Members List */}
          <div className="max-h-72 overflow-y-auto space-y-2 py-2">
            {isLoading ? (
              <div className="flex justify-center p-6 text-sm text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : members && members.length > 0 ? (
              members.map((member) => {
                const name = member.user?.name || member.userName || 'Member'
                const email = member.user?.email || member.userEmail || ''
                const role = member.user?.role || member.userRole || 'USER'
                const memberUserId = member.user?.id || member.userId

                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-lg border p-2.5 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-xs">
                        {name.charAt(0).toUpperCase()}
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-xs font-semibold truncate leading-tight">{name}</p>
                        {email && <p className="text-[11px] text-muted-foreground truncate">{email}</p>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={role === 'ADMIN' ? 'default' : 'secondary'} className="text-[10px]">
                        {role}
                      </Badge>

                      {isAdmin && memberUserId && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => setMemberToRemove({ id: memberUserId, name })}
                          disabled={removeMemberMutation.isPending}
                          aria-label={`Remove ${name} from project`}
                          title="Remove Member"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="text-center text-xs text-muted-foreground py-6">No members in this project.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Remove Member Confirmation Dialog */}
      <ConfirmDialog
        open={memberToRemove !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setMemberToRemove(null)
        }}
        title="Remove Project Member"
        description={`Are you sure you want to remove "${memberToRemove?.name}" from this project? Members with active tasks cannot be removed until tasks are reassigned.`}
        confirmText="Remove Member"
        variant="destructive"
        onConfirm={() => {
          if (memberToRemove) {
            removeMemberMutation.mutate(memberToRemove.id)
          }
        }}
        isPending={removeMemberMutation.isPending}
      />
    </>
  )
}
