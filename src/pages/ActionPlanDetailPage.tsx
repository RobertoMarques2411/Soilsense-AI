import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, CheckSquare, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import type { PriorityLevel, TaskHorizon } from '@/domain/models'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { EmptyState, PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { cn, generateId } from '@/lib/utils'

export function ActionPlanDetailPage() {
  const { t } = useTranslation()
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
  const completedCount = plan.tasks.filter((tk) => tk.completed).length
  const pct = plan.tasks.length > 0 ? Math.round((completedCount / plan.tasks.length) * 100) : 0

  const toggleTask = async (taskId: string) => {
    const now = new Date().toISOString()
    const target = plan.tasks.find((tk) => tk.id === taskId)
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

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        to="/action-plans"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('nav.actionPlans')}
      </Link>

      <PageHeader
        title={plan.title}
        description={garden ? `${garden.name} • ${plan.summary}` : plan.summary}
        badges={
          <>
            {plan.isDemo && <DataSourceBadge source="demo_data" />}
            <StatusChip tone={pct === 100 ? 'success' : 'info'}>
              {t('actionPlan.progress')}: {completedCount}/{plan.tasks.length} ({pct}%)
            </StatusChip>
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 text-red-700 dark:bg-red-950/40 dark:border-red-900 dark:text-red-200 px-3.5 py-2 text-xs font-bold cursor-pointer hover:opacity-90"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            {t('actionPlan.deletePlan')}
          </button>
        }
      />

      {/* Task list */}
      <div className="space-y-3">
        {plan.tasks.map((task) => (
          <div key={task.id} className="card-surface p-4 space-y-3">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => void toggleTask(task.id)}
                aria-label={task.title}
                className="mt-1 h-4 w-4 accent-[#173E2C] cursor-pointer"
              />
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={cn('font-semibold text-sm', task.completed && 'line-through text-[var(--text-muted)]')}>
                    {task.title}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <StatusChip tone={task.priority === 'high' ? 'error' : task.priority === 'medium' ? 'warning' : 'neutral'}>
                      {t(`actionPlan.priority.${task.priority}`)}
                    </StatusChip>
                    <StatusChip tone="info">{t(`actionPlan.horizon.${task.horizon}`)}</StatusChip>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{task.description}</p>
              </div>
            </div>
            <div className="pl-7">
              <input
                type="text"
                defaultValue={task.observationNote ?? ''}
                onBlur={(e) => {
                  if (e.target.value !== (task.observationNote ?? '')) {
                    void updateNote(task.id, e.target.value)
                  }
                }}
                placeholder={t('actionPlan.notesPlaceholder')}
                aria-label={t('actionPlan.notesLabel')}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Add new task */}
      <section className="card-surface p-5 space-y-3">
        <h2 className="font-heading font-bold text-sm">{t('actionPlan.addTaskTitle')}</h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder={t('actionPlan.taskPlaceholder')}
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
          <select
            value={taskPriority}
            onChange={(e) => setTaskPriority(e.target.value as PriorityLevel)}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold"
          >
            <option value="high">{t('actionPlan.priority.high')}</option>
            <option value="medium">{t('actionPlan.priority.medium')}</option>
            <option value="low">{t('actionPlan.priority.low')}</option>
          </select>
          <select
            value={taskHorizon}
            onChange={(e) => setTaskHorizon(e.target.value as TaskHorizon)}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold"
          >
            <option value="immediate">{t('actionPlan.horizon.immediate')}</option>
            <option value="short_term">{t('actionPlan.horizon.short_term')}</option>
            <option value="long_term">{t('actionPlan.horizon.long_term')}</option>
          </select>
          <button
            type="button"
            onClick={() => void handleAddTask()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#173E2C] text-white px-4 py-2 text-xs font-bold cursor-pointer hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {t('actionPlan.addTask')}
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmDelete}
        title={t('actionPlan.confirmDeleteTitle')}
        description={t('actionPlan.confirmDeleteDesc')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        destructive
        onConfirm={() => void handleDeletePlan()}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
