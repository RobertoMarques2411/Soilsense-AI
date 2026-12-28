import { cn } from '@/lib/utils'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="card-surface max-w-md w-full p-6 space-y-4">
        <h3 id="confirm-dialog-title" className="text-lg font-bold font-heading">
          {title}
        </h3>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">{description}</p>
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={cn(
              'rounded-xl px-4 py-2 text-sm font-semibold text-white cursor-pointer',
              destructive
                ? 'bg-[#B54D43] hover:bg-[#993f36]'
                : 'bg-[var(--primary)] text-[var(--primary-fg)] hover:opacity-95',
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
