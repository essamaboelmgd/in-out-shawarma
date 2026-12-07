import { useProductSheet } from '../../hooks/useProductSheet'
import { getProduct } from '../../data/menu'
import { defaultSelection } from '../../lib/pricing'
import { useCart } from '../../state/CartContext'
import { useToast } from '../../state/ToastContext'
import { ProductSheet } from './ProductSheet'

/** Renders the sheet for whatever ?item= or ?edit= is in the URL. */
export function ProductSheetController() {
  const { productId, editLineId, close } = useProductSheet()
  const { lines, addItem, updateItem } = useCart()
  const { showToast } = useToast()

  const editLine = editLineId ? lines.find((l) => l.lineId === editLineId) : undefined
  const product = getProduct(editLine?.productId ?? productId ?? '')
  if (!product) return null

  if (editLine) {
    return (
      <ProductSheet
        key={editLine.lineId}
        product={product}
        mode="edit"
        initialSelection={editLine.selection}
        initialQuantity={editLine.quantity}
        onClose={close}
        onSubmit={(selection, quantity) => {
          updateItem(editLine.lineId, selection, quantity)
          showToast('تم حفظ التعديل')
          close()
        }}
      />
    )
  }

  return (
    <ProductSheet
      key={product.id}
      product={product}
      mode="add"
      initialSelection={defaultSelection(product)}
      initialQuantity={1}
      onClose={close}
      onSubmit={(selection, quantity) => {
        addItem(product.id, selection, quantity)
        showToast(`تمت إضافة ${product.name} للسلة`)
        close()
      }}
    />
  )
}
