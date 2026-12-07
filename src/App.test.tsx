import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

const savedCart = {
  orderType: 'delivery',
  lines: [
    {
      lineId: 'l1',
      productId: 'shawarma-beef',
      quantity: 2,
      selection: { options: { bread: 'pita' }, addonIds: [], removals: [], note: '' },
    },
  ],
}

function renderAt(path: string, cart: unknown = savedCart) {
  localStorage.setItem('inout.cart.v1', JSON.stringify(cart))
  window.history.pushState({}, '', path)
  render(<App />)
}

describe('floating "order now" button', () => {
  it('shows the item count and total when the cart has items', () => {
    renderAt('/menu')
    const fab = screen.getByRole('link', { name: /اطلب الآن/ })
    expect(fab).toHaveAttribute('href', '/cart')
    expect(fab).toHaveTextContent('2 أصناف · 38 ₪')
  })

  it('is hidden when the cart is empty', () => {
    renderAt('/menu', { orderType: 'delivery', lines: [] })
    expect(screen.queryByRole('link', { name: /اطلب الآن/ })).not.toBeInTheDocument()
  })

  it('is hidden on the cart page itself', () => {
    renderAt('/cart')
    expect(screen.queryByRole('link', { name: /اطلب الآن/ })).not.toBeInTheDocument()
  })
})

describe('checkout details', () => {
  it('marks name, phone and address as required fields', () => {
    renderAt('/cart')
    for (const label of ['الاسم', 'رقم الجوال', 'العنوان']) {
      expect(screen.getByLabelText(new RegExp(label))).toHaveAttribute('aria-required', 'true')
    }
  })
})
