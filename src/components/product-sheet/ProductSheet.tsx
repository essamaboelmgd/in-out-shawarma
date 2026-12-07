import { useEffect, useId, useRef, useState } from 'react'
import { PencilLine, X } from 'lucide-react'
import type { Product, Selection } from '../../types'
import { formatPrice, unitPrice } from '../../lib/pricing'
import { QtyStepper } from '../QtyStepper'
import { AddonPicker, OptionGroupPicker, RemovalPicker } from './ChoicePickers'

export const NOTE_MAX_LENGTH = 150

type Props = {
  product: Product
  initialSelection: Selection
  initialQuantity: number
  mode: 'add' | 'edit'
  onSubmit: (selection: Selection, quantity: number) => void
  onClose: () => void
}

function toggle(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

/** Locks page scroll, closes on Escape and restores focus when the sheet closes. */
function useDialogBehaviour(onClose: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus?.()
    }
  }, [onClose])
  return dialogRef
}

export function ProductSheet({ product, initialSelection, initialQuantity, mode, onSubmit, onClose }: Props) {
  const [selection, setSelection] = useState<Selection>(initialSelection)
  const [quantity, setQuantity] = useState(initialQuantity)
  const dialogRef = useDialogBehaviour(onClose)
  const titleId = useId()
  const noteId = useId()

  const total = unitPrice(product, selection) * quantity
  const update = (patch: Partial<Selection>) => setSelection((s) => ({ ...s, ...patch }))

  return (
    <div className="sheet-layer">
      <button type="button" className="sheet-backdrop" aria-label="إغلاق" onClick={onClose} tabIndex={-1} />
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={dialogRef} tabIndex={-1}>
        <div className="sheet__scroll">
          <span className="sheet__handle" aria-hidden />
          <header className="sheet__product">
            <img className="sheet__photo" src={product.image} alt="" width={104} height={104} />
            <div className="sheet__intro">
              <h2 id={titleId}>{product.name}</h2>
              <p>{product.description}</p>
              {product.includes && <p className="sheet__includes">تشمل: {product.includes.join('، ')}</p>}
            </div>
            <button type="button" className="icon-btn icon-btn--soft" aria-label="إغلاق" onClick={onClose}>
              <X size={18} aria-hidden />
            </button>
          </header>

          {product.optionGroups.map((group) => (
            <OptionGroupPicker
              key={group.id}
              group={group}
              basePrice={product.basePrice}
              value={selection.options[group.id]}
              onChange={(choiceId) => update({ options: { ...selection.options, [group.id]: choiceId } })}
            />
          ))}
          <AddonPicker
            addons={product.addons}
            selected={selection.addonIds}
            onToggle={(id) => update({ addonIds: toggle(selection.addonIds, id) })}
          />
          <RemovalPicker
            items={product.removables}
            selected={selection.removals}
            onToggle={(item) => update({ removals: toggle(selection.removals, item) })}
          />

          <section className="sheet-section">
            <header className="sheet-section__head">
              <h3>
                <label htmlFor={noteId}>ملاحظة للمطبخ</label>
              </h3>
              <span className="sheet-section__hint">اختياري</span>
            </header>
            <div className="note-field">
              <PencilLine size={18} aria-hidden />
              <textarea
                id={noteId}
                rows={2}
                maxLength={NOTE_MAX_LENGTH}
                placeholder="مثلاً: الخبز مقرمش زيادة، الصوص على جنب..."
                value={selection.note}
                onChange={(e) => update({ note: e.target.value })}
              />
            </div>
            <p className="note-count" dir="ltr">
              {selection.note.length} / {NOTE_MAX_LENGTH}
            </p>
          </section>
        </div>

        <footer className="sheet__footer">
          <QtyStepper value={quantity} onChange={setQuantity} label="الكمية" />
          <button type="button" className="btn btn--dark btn--split" onClick={() => onSubmit(selection, quantity)}>
            <span>{mode === 'add' ? 'أضف للسلة' : 'حفظ التعديل'}</span>
            <span className="btn__price">{formatPrice(total)}</span>
          </button>
        </footer>
      </div>
    </div>
  )
}
