import { useCallback } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

/**
 * The product sheet lives in the URL (?item=<productId> or ?edit=<lineId>),
 * so the phone's back button closes it instead of leaving the page.
 */
export function useProductSheet() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const openWith = useCallback(
    (key: 'item' | 'edit', value: string) => {
      const next = new URLSearchParams(params)
      next.delete('item')
      next.delete('edit')
      next.set(key, value)
      setParams(next, { state: { sheet: true } })
    },
    [params, setParams],
  )

  const close = useCallback(() => {
    const openedInApp = (location.state as { sheet?: boolean } | null)?.sheet === true
    if (openedInApp) {
      navigate(-1)
      return
    }
    const next = new URLSearchParams(params)
    next.delete('item')
    next.delete('edit')
    setParams(next, { replace: true })
  }, [location.state, navigate, params, setParams])

  return {
    productId: params.get('item'),
    editLineId: params.get('edit'),
    openProduct: (productId: string) => openWith('item', productId),
    editLine: (lineId: string) => openWith('edit', lineId),
    close,
  }
}
