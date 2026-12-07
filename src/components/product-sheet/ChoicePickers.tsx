import { Check, Plus, X } from 'lucide-react'
import type { Addon, OptionGroup } from '../../types'
import { formatPrice } from '../../lib/pricing'

type GroupProps = {
  group: OptionGroup
  basePrice: number
  value: string
  onChange: (choiceId: string) => void
}

/** Required single choice, shown as big tiles with the final price. */
export function OptionGroupPicker({ group, basePrice, value, onChange }: GroupProps) {
  const titleId = `group-${group.id}`
  return (
    <section className="sheet-section">
      <header className="sheet-section__head">
        <h3 id={titleId}>{group.title}</h3>
        <span className="sheet-section__hint sheet-section__hint--required">* مطلوب</span>
      </header>
      <div className="choice-tiles" role="radiogroup" aria-labelledby={titleId}>
        {group.choices.map((c) => {
          const isActive = c.id === value
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              className={`choice-tile${isActive ? ' is-active' : ''}`}
              onClick={() => onChange(c.id)}
            >
              <span className="choice-tile__label">{c.label}</span>
              <span className="choice-tile__price">{formatPrice(basePrice + c.priceDelta)}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

type AddonProps = {
  addons: Addon[]
  selected: string[]
  onToggle: (addonId: string) => void
}

export function AddonPicker({ addons, selected, onToggle }: AddonProps) {
  if (addons.length === 0) return null
  return (
    <section className="sheet-section">
      <header className="sheet-section__head">
        <h3>ضيف على طلبك</h3>
        <span className="sheet-section__hint">اختياري</span>
      </header>
      <div className="chip-wrap">
        {addons.map((a) => {
          const isOn = selected.includes(a.id)
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={isOn}
              className={`chip chip--addon${isOn ? ' is-on' : ''}`}
              onClick={() => onToggle(a.id)}
            >
              <span className="chip__icon" aria-hidden>
                {isOn ? <Check size={12} strokeWidth={3} /> : <Plus size={12} strokeWidth={3} />}
              </span>
              <span className="chip__label">{a.label}</span>
              <span className="chip__price">+{formatPrice(a.price)}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

type RemovalProps = {
  items: string[]
  selected: string[]
  onToggle: (item: string) => void
}

export function RemovalPicker({ items, selected, onToggle }: RemovalProps) {
  if (items.length === 0) return null
  return (
    <section className="sheet-section">
      <header className="sheet-section__head">
        <h3>بدون...</h3>
        <span className="sheet-section__hint">اضغط لإزالة المكوّن</span>
      </header>
      <div className="chip-wrap">
        {items.map((item) => {
          const isRemoved = selected.includes(item)
          return (
            <button
              key={item}
              type="button"
              aria-pressed={isRemoved}
              aria-label={`بدون ${item}`}
              className={`chip chip--remove${isRemoved ? ' is-on' : ''}`}
              onClick={() => onToggle(item)}
            >
              <span className="chip__label">{item}</span>
              {isRemoved && <X size={14} strokeWidth={2.75} aria-hidden />}
            </button>
          )
        })}
      </div>
    </section>
  )
}
