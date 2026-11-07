import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  FolderKanban,
  Plus,
  Search,
  Calendar,
  Users,
  Edit,
  Archive,
  RefreshCw,
  ArrowRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { projectsApi, type Project, type CreateProjectPayload, type UpdateProjectPayload } from '../api/projects.api'
import { ProjectFormModal } from '../components/ProjectFormModal'
import { ProjectMembersModal } from '../components/ProjectMembersModal'
import { useAuthStore } from '@/stores/authStore'
import { toast } from 'sonner'
import { formatDate, getApiErrorMessage } from '@/lib/utils'

export function ProjectsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const isAdmin = user?.role === 'ADMIN'

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ACTIVE' | 'ARCHIVED' | undefined>('ACTIVE')
  const [page, setPage] = useState(0)

  // Modal States
  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [membersModalOpen, setMembersModalOpen] = useState(false)
  const [selectedProjectForMembers, setSelectedProjectForMembers] = useState<Project | null>(null)
  const [projectToArchive, setProjectToArchive] = useState<Project | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['projects', { page, status: statusFilter, search }],
    queryFn: () =>
      projectsApi.getProjects({
        page,
        size: 9,
        status: statusFilter,
        search: search ? search : undefined,
      }),
  })

  // Create / Update Mutation
  const saveProjectMutation = useMutation({
    mutationFn: (payload: CreateProjectPayload | UpdateProjectPayload) => {
      if (editingProject) {
        return projectsApi.updateProject(editingProject.id, payload)
      }
      return projectsApi.createProject(payload as CreateProjectPayload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success(editingProject ? 'Project updated successfully' : 'Project created successfully')
      setFormModalOpen(false)
      setEditingProject(null)
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Operation failed.'))
    },
  })

  // Archive Mutation
  const archiveMutation = useMutation({
    mutationFn: (id: number) => projectsApi.archiveProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Project archived successfully')
      setProjectToArchive(null)
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Failed to archive project.'))
    },
  })

  // Restore Mutation
  const restoreMutation = useMutation({
    mutationFn: (id: number) => projectsApi.restoreProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      toast.success('Project restored to active')
    },
    onError: (err: any) => {
      toast.error(getApiErrorMessage(err, 'Failed to restore project.'))
    },
  })

  const handleOpenCreate = () => {
    setEditingProject(null)
    setFormModalOpen(true)
  }

  const handleOpenEdit = (project: Project, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingProject(project)
    setFormModalOpen(true)
  }

  const handleOpenMembers = (project: Project, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedProjectForMembers(project)
    setMembersModalOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground text-sm">
            Collaborative team workspaces and task boards.
          </p>
        </div>

        <Button onClick={handleOpenCreate} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" /> New Project
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            aria-label="Search projects"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            className="pl-9 h-9"
          />
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto bg-muted/60 p-1 rounded-lg border text-xs" role="tablist" aria-label="Project status filter">
          <button
            role="tab"
            aria-selected={statusFilter === 'ACTIVE'}
            onClick={() => {
              setStatusFilter('ACTIVE')
              setPage(0)
            }}
            className={`px-3 py-1 rounded-md font-medium transition-all ${
              statusFilter === 'ACTIVE'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Active
          </button>
          <button
            role="tab"
            aria-selected={statusFilter === 'ARCHIVED'}
            onClick={() => {
              setStatusFilter('ARCHIVED')
              setPage(0)
            }}
            className={`px-3 py-1 rounded-md font-medium transition-all ${
              statusFilter === 'ARCHIVED'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Archived
          </button>
          <button
            role="tab"
            aria-selected={statusFilter === undefined}
            onClick={() => {
              setStatusFilter(undefined)
              setPage(0)
            }}
            className={`px-3 py-1 rounded-md font-medium transition-all ${
              statusFilter === undefined
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            All
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : data?.content && data.content.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.content.map((project) => {
            const canEdit = isAdmin || (project.createdBy?.id || project.createdById) === user?.id
            const isArchived = project.archived || project.status === 'ARCHIVED'
            const createdByName = project.createdBy?.name || project.createdByName || 'System Administrator'

            return (
              <Card
                key={project.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/projects/${project.id}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    navigate(`/projects/${project.id}`)
                  }
                }}
                className="group relative flex flex-col justify-between border-border/80 hover:border-border hover:shadow-md transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                        <FolderKanban className="h-4 w-4" />
                      </div>
                      <CardTitle className="text-base group-hover:text-primary transition-colors truncate">
                        {project.name}
                      </CardTitle>
                    </div>

                    <Badge
                      variant={isArchived ? 'secondary' : 'success'}
                      className="text-[10px] uppercase font-semibold shrink-0"
                    >
                      {isArchived ? 'ARCHIVED' : 'ACTIVE'}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pb-3">
                  <p className="text-xs text-muted-foreground line-clamp-2 h-8">
                    {project.description || 'No description provided.'}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {formatDate(project.startDate)} → {formatDate(project.deadline)}
                    </span>
                  </div>
                </CardContent>

                <CardFooter className="border-t pt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="truncate pr-2">By {createdByName}</span>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-foreground"
                      onClick={(e) => handleOpenMembers(project, e)}
                      aria-label="Project Members"
                      title="Project Members"
                    >
                      <Users className="h-3.5 w-3.5" />
                    </Button>

                    {canEdit && !isArchived && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        onClick={(e) => handleOpenEdit(project, e)}
                        aria-label="Edit Project"
                        title="Edit Project"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                    )}

                    {isAdmin && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        onClick={(e) => {
                          e.stopPropagation()
                          if (isArchived) {
                            restoreMutation.mutate(project.id)
                          } else {
                            setProjectToArchive(project)
                          }
                        }}
                        aria-label={isArchived ? 'Restore Project' : 'Archive Project'}
                        title={isArchived ? 'Restore Project' : 'Archive Project'}
                      >
                        {isArchived ? (
                          <RefreshCw className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Archive className="h-3.5 w-3.5 text-amber-500" />
                        )}
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-transform"
                      onClick={() => navigate(`/projects/${project.id}`)}
                      aria-label="Open Workspace"
                      title="Open Workspace"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl border border-dashed border-border/80 bg-muted/20">
          <FolderKanban className="h-10 w-10 text-muted-foreground/60 mb-3" />
          <p className="text-sm font-semibold">No projects found</p>
          <p className="text-xs text-muted-foreground mt-1 mb-4">
            Create a new workspace to start tracking team tasks.
          </p>
          <Button onClick={handleOpenCreate} size="sm">
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Create Project
          </Button>
        </div>
      )}

      {/* Pagination Controls */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between border-t pt-4 text-xs text-muted-foreground">
          <span>
            Page {data.pageNumber + 1} of {data.totalPages} ({data.totalElements} projects)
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

      {/* Create / Edit Modal */}
      <ProjectFormModal
        open={formModalOpen}
        onOpenChange={setFormModalOpen}
        initialData={editingProject}
        onSubmit={async (data) => {
          saveProjectMutation.mutate(data)
        }}
        isSubmitting={saveProjectMutation.isPending}
      />

      {/* Members Modal */}
      {selectedProjectForMembers && (
        <ProjectMembersModal
          open={membersModalOpen}
          onOpenChange={setMembersModalOpen}
          projectId={selectedProjectForMembers.id}
          projectName={selectedProjectForMembers.name}
        />
      )}

      {/* Archive Confirmation Dialog */}
      <ConfirmDialog
        open={projectToArchive !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setProjectToArchive(null)
        }}
        title="Archive Project"
        description={`Are you sure you want to archive "${projectToArchive?.name}"? Team members will no longer be able to add or modify tasks until it is restored.`}
        confirmText="Archive Project"
        variant="destructive"
        onConfirm={() => {
          if (projectToArchive) {
            archiveMutation.mutate(projectToArchive.id)
          }
        }}
        isPending={archiveMutation.isPending}
      />
    </div>
  )
}
