import type { OrderType } from '../types'

type Props = {
  value: OrderType
  onChange: (value: OrderType) => void
  tone?: 'dark' | 'light'
}

const OPTIONS: { value: OrderType; label: string }[] = [
  { value: 'delivery', label: 'توصيل للبيت' },
  { value: 'pickup', label: 'استلام من المحل' },
]

export function OrderTypeToggle({ value, onChange, tone = 'dark' }: Props) {
  return (
    <div className={`segmented segmented--${tone}`} role="radiogroup" aria-label="نوع الطلب">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`segmented__option${value === o.value ? ' is-active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
