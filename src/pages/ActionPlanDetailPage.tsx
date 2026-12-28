import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckSquare, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import type { PriorityLevel, TaskHorizon } from '@/domain/models'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { EmptyState, PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { cn, generateId } from '@/lib/utils'

export function ActionPlanDetailPage() {
  const { planId } = useParams<{ planId: string }>()
  const { actionPlans, gardens, upsertActionPlan, removeActionPlan, addEvent } = useApp()
  const navigate = useNavigate()

  const plan = actionPlans.find((p) => p.id === planId)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')
  const [taskHorizon, setTaskHorizon] = useState<TaskHorizon>('short_term')
  const [taskPriority, setTaskPriority] = useState<PriorityLevel>('medium')

  if (!plan) {
    return (
      <EmptyState
        icon={<CheckSquare className="h-6 w-6" />}
        title={t('actionPlan.notFound')}
        description={t('actionPlan.notFoundDesc')}
        action={
          <Link to="/action-plans" className="rounded-xl bg-[#173E2C] text-white px-4 py-2 text-sm font-bold">
            {t('actionPlan.backToActionPlans')}
          </Link>
        }
      />
    )
  }

  const garden = gardens.find((g) => g.id === plan.gardenId)

  const toggleTask = async (taskId: string) => {
    const now = new Date().toISOString()
    const target = plan.tasks.find((t) => t.id === taskId)
    const updatedTasks = plan.tasks.map((tk) =>
      tk.id === taskId
        ? { ...tk, completed: !tk.completed, completedAt: !tk.completed ? now : undefined }
        : tk,
    )
    await upsertActionPlan({ ...plan, tasks: updatedTasks, updatedAt: now })
    if (target && !target.completed) {
      await addEvent({
        id: generateId('ev'),
        gardenId: plan.gardenId,
        type: 'action_completed',
        title: `Completed: ${target.title}`,
        description: `From plan "${plan.title}"`,
        date: now,
        relatedId: plan.id,
        dataSource: 'user_reported',
        isDemo: false,
      })
    }
  }

  const updateNote = async (taskId: string, observationNote: string) => {
    await upsertActionPlan({
      ...plan,
      tasks: plan.tasks.map((tk) => (tk.id === taskId ? { ...tk, observationNote } : tk)),
      updatedAt: new Date().toISOString(),
    })
  }

  const handleAddTask = async () => {
    const trimmed = taskTitle.trim()
    if (!trimmed) return
    await upsertActionPlan({
      ...plan,
      tasks: [
        ...plan.tasks,
        {
          id: generateId('task'),
          title: trimmed,
          description: t('actionPlan.taskAddedDesc'),
          category: 'custom',
          priority: taskPriority,
          horizon: taskHorizon,
          completed: false,
        },
      ],
      updatedAt: new Date().toISOString(),
    })
    setTaskTitle('')
    toast.success(t('actionPlan.taskAdded'))
  }

  const handleDeletePlan = async () => {
    await removeActionPlan(plan.id)
    toast.success(t('actionPlan.planDeleted'))
    navigate('/action-plans', { replace: true })
  }
}