import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProductSheet } from './ProductSheet'
import { getProduct } from '../../data/menu'
import { defaultSelection } from '../../lib/pricing'

const beef = getProduct('shawarma-beef')!

function setup() {
  const onSubmit = vi.fn()
  const onClose = vi.fn()
  render(
    <ProductSheet
      product={beef}
      mode="add"
      initialSelection={defaultSelection(beef)}
      initialQuantity={1}
      onSubmit={onSubmit}
      onClose={onClose}
    />,
  )
  return { onSubmit, onClose, user: userEvent.setup() }
}

const addButton = () => screen.getByRole('button', { name: /أضف للسلة/ })

describe('ProductSheet', () => {
  it('starts with pita selected at the pita price', () => {
    setup()
    expect(screen.getByRole('radio', { name: /بيتا/ })).toHaveAttribute('aria-checked', 'true')
    expect(addButton()).toHaveTextContent('19 ₪')
  })

  it('updates the price as bread, add-ons and quantity change', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('radio', { name: /باجيت/ }))
    expect(addButton()).toHaveTextContent('27 ₪')
    await user.click(screen.getByRole('button', { name: /موتزريلا/ }))
    expect(addButton()).toHaveTextContent('30 ₪')
    await user.click(screen.getByRole('button', { name: 'زيادة الكمية' }))
    expect(addButton()).toHaveTextContent('60 ₪')
  })

  it('submits bread, add-ons, removals and the kitchen note', async () => {
    const { user, onSubmit } = setup()
    await user.click(screen.getByRole('radio', { name: /لغة/ }))
    await user.click(screen.getByRole('button', { name: /ثومية/ }))
    await user.click(screen.getByRole('button', { name: 'بدون بصل' }))
    await user.type(screen.getByLabelText('ملاحظة للمطبخ'), 'مقرمش زيادة')
    await user.click(addButton())
    expect(onSubmit).toHaveBeenCalledWith(
      { options: { bread: 'laffa' }, addonIds: ['garlic'], removals: ['بصل'], note: 'مقرمش زيادة' },
      1,
    )
  })

  it('toggles an add-on off when tapped twice', async () => {
    const { user } = setup()
    const chip = screen.getByRole('button', { name: /موتزريلا/ })
    await user.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    await user.click(chip)
    expect(chip).toHaveAttribute('aria-pressed', 'false')
  })

  it('closes on Escape and on the close button', async () => {
    const { user, onClose } = setup()
    await user.keyboard('{Escape}')
    await user.click(screen.getAllByRole('button', { name: 'إغلاق' })[1])
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('does not let quantity go below one', () => {
    setup()
    expect(screen.getByRole('button', { name: 'إنقاص الكمية' })).toBeDisabled()
  })
})
