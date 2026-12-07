import { Minus, Plus, Trash2 } from 'lucide-react'
import { MAX_QUANTITY } from '../state/cartReducer'

type Props = {
  value: number
  onChange: (value: number) => void
  /** 0 lets the minus button remove the item (shows a trash icon at 1). */
  min?: number
  size?: 'sm' | 'md'
  label: string
}

export function QtyStepper({ value, onChange, min = 1, size = 'md', label }: Props) {
  const isRemove = min === 0 && value === 1
  return (
    <div className={`stepper stepper--${size}`} role="group" aria-label={label}>
      <button
        type="button"
        className="stepper__btn stepper__btn--plus"
        aria-label="زيادة الكمية"
        disabled={value >= MAX_QUANTITY}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={16} strokeWidth={2.5} aria-hidden />
      </button>
      <span className="stepper__value" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="stepper__btn"
        aria-label={isRemove ? 'حذف من السلة' : 'إنقاص الكمية'}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        {isRemove ? <Trash2 size={15} aria-hidden /> : <Minus size={16} strokeWidth={2.5} aria-hidden />}
      </button>
    </div>
  )
}
