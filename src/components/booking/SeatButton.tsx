import { cn } from '@/lib/utils'

interface SeatButtonProps {
  status: 'available' | 'booked' | 'selected'
  label: string
  onClick: () => void
  disabled: boolean
}

export default function SeatButton({
  status,
  label,
  onClick,
  disabled,
}: SeatButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || status === 'booked'}
      title={label}
      className={cn(
        'w-7 h-7 rounded text-[10px] font-medium transition-colors border',
        status === 'available' &&
          !disabled &&
          'bg-background border-border hover:border-primary hover:bg-primary/10 cursor-pointer',
        status === 'available' &&
          disabled &&
          'bg-background border-border opacity-50 cursor-not-allowed',
        status === 'selected' &&
          'bg-primary text-primary-foreground border-primary cursor-pointer',
        status === 'booked' &&
          'bg-muted text-muted-foreground border-muted cursor-not-allowed',
      )}
    >
      {label}
    </button>
  )
}
