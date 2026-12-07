import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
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

describe('confirming the order', () => {
  function fillAndConfirm() {
    renderAt('/cart')
    fireEvent.change(screen.getByLabelText(/الاسم/), { target: { value: 'أحمد' } })
    fireEvent.change(screen.getByLabelText(/رقم الجوال/), { target: { value: '0591234567' } })
    fireEvent.change(screen.getByLabelText(/العنوان/), { target: { value: 'غزة، شارع الجلاء' } })
    fireEvent.click(screen.getByRole('button', { name: /أكّد الطلب/ }))
  }

  it('opens WhatsApp with the order straight away and shows the success page', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue({} as Window)
    fillAndConfirm()
    expect(open).toHaveBeenCalledTimes(1)
    expect(String(open.mock.calls[0][0])).toMatch(/^https:\/\/wa\.me\/970594934134\?text=/)
    expect(screen.getByText(/فتحنا لك واتساب/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /أرسل الطلب عبر واتساب/ })).toBeInTheDocument()
    open.mockRestore()
  })

  it('keeps the WhatsApp button as the way to send when the browser blocks the new tab', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    fillAndConfirm()
    expect(screen.getByText(/اضغط على زر واتساب/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /أرسل الطلب عبر واتساب/ })).toBeInTheDocument()
    open.mockRestore()
  })
})
