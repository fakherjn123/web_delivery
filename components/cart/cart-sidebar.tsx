"use client"

import { ShoppingCart, X } from "lucide-react"
import type {
  CartItem,
  CheckoutForm,
  DeliveryCoordinates,
} from "@/lib/utils/whatsapp"
import { CartItemRow } from "./cart-item-row"
import { formatPrice } from "@/lib/utils/price"
import { DEFAULT_DELIVERY_ETA } from "@/lib/constants"
import { DeliveryLocationPicker } from "@/components/delivery/location-picker"

interface CartSidebarProps {
  isOpen: boolean
  cart: CartItem[]
  total: number
  checkoutForm: CheckoutForm
  hasPendingCheckout: boolean
  deliveryFee: number
  estimatedDelivery: string
  coordinates: DeliveryCoordinates | null
  onClose: () => void
  onUpdateQuantity: (productId: string, newQuantity: number) => void
  onRemove?: (productId: string) => void
  onRemoveItem?: (productId: string) => void
  onEditItem?: (item: CartItem) => void
  onClearCart: () => void
  onCheckout: (deliveryFee: number, estimatedDelivery: string) => void
  onConfirmCheckoutSent: () => void
  onUpdateField: (field: "address" | "phone" | "notes", value: string) => void
  onUpdateCoordinates: (coordinates: DeliveryCoordinates | null) => void
}

export function CartSidebar({
  isOpen,
  cart,
  total,
  checkoutForm,
  hasPendingCheckout,
  deliveryFee,
  estimatedDelivery,
  coordinates,
  onClose,
  onUpdateQuantity,
  onRemove,
  onRemoveItem,
  onEditItem,
  onClearCart,
  onCheckout,
  onConfirmCheckoutSent,
  onUpdateField,
  onUpdateCoordinates,
}: CartSidebarProps) {
  if (!isOpen) return null

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="fixed right-0 top-0 z-50 h-full w-full overflow-y-auto bg-background shadow-2xl md:w-96"
        role="dialog"
        aria-label="السلة"
      >
        <div className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-black text-foreground">سلة المشتريات</h2>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Close cart"
            >
              <X size={24} />
            </button>
          </div>

          {cart.length === 0 ? (
            <EmptyCart />
          ) : (
            <FilledCart
              cart={cart}
              total={total}
              checkoutForm={checkoutForm}
              hasPendingCheckout={hasPendingCheckout}
              deliveryFee={deliveryFee}
              estimatedDelivery={estimatedDelivery}
              coordinates={coordinates}
              onUpdateQuantity={onUpdateQuantity}
              onRemove={onRemove}
              onRemoveItem={onRemoveItem}
              onEditItem={onEditItem}
              onClearCart={onClearCart}
              onCheckout={onCheckout}
              onConfirmCheckoutSent={onConfirmCheckoutSent}
              onUpdateField={onUpdateField}
              onUpdateCoordinates={onUpdateCoordinates}
            />
          )}
        </div>
      </aside>
    </>
  )
}

function EmptyCart() {
  return (
    <div className="py-12 text-center">
      <ShoppingCart size={64} className="mx-auto mb-4 text-muted-foreground/30" />
      <p className="text-lg text-muted-foreground">سلتك فارغة</p>
    </div>
  )
}

interface FilledCartProps {
  cart: CartItem[]
  total: number
  checkoutForm: CheckoutForm
  hasPendingCheckout: boolean
  deliveryFee: number
  estimatedDelivery: string
  coordinates: DeliveryCoordinates | null
  onUpdateQuantity: (productId: string, newQuantity: number) => void
  onRemove?: (productId: string) => void
  onRemoveItem?: (productId: string) => void
  onEditItem?: (item: CartItem) => void
  onClearCart: () => void
  onCheckout: (deliveryFee: number, estimatedDelivery: string) => void
  onConfirmCheckoutSent: () => void
  onUpdateField: (field: "address" | "phone" | "notes", value: string) => void
  onUpdateCoordinates: (coordinates: DeliveryCoordinates | null) => void
}

function FilledCart({
  cart,
  total,
  checkoutForm,
  hasPendingCheckout,
  deliveryFee,
  estimatedDelivery,
  coordinates,
  onUpdateQuantity,
  onRemove,
  onRemoveItem,
  onEditItem,
  onClearCart,
  onCheckout,
  onConfirmCheckoutSent,
  onUpdateField,
  onUpdateCoordinates,
}: FilledCartProps) {
  const handleRemove = (id: string) => {
    if (onRemove) return onRemove(id)
    if (onRemoveItem) return onRemoveItem(id)
  }

  return (
    <>
      <div className="mb-6 space-y-4">
        {cart.map((item) => (
          <CartItemRow
            key={item.id}
            item={item}
            onUpdateQuantity={onUpdateQuantity}
            onRemove={handleRemove}
            onEdit={onEditItem}
          />
        ))}
      </div>

      <div className="mb-6 border-t border-border pt-4">
        {cart[0]?.restaurantName && (
          <div className="mb-3 text-sm text-muted-foreground">
            المطعم: <span className="font-bold text-foreground">{cart[0].restaurantName}</span>
          </div>
        )}
        <div className="mb-2 flex items-center justify-between">
          <span className="text-muted-foreground">المجموع الفرعي</span>
          <span className="font-bold text-foreground">
            {formatPrice(total)}
          </span>
        </div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">التوصيل · {estimatedDelivery}</span>
          <span className="font-bold text-foreground">{formatPrice(deliveryFee)}</span>
        </div>
        <div className="flex items-center justify-between text-xl font-black">
          <span>المجموع</span>
          <span className="text-brand-orange">
            {formatPrice(total + deliveryFee)}
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          الدفع نقداً عند استلام الطلب.
        </p>
      </div>

      <div className="mb-6 space-y-4">
        <input
          type="text"
          placeholder="عنوان التوصيل *"
          value={checkoutForm.address}
          onChange={(e) => onUpdateField("address", e.target.value)}
          className="w-full rounded-lg border-2 border-input bg-background p-3 text-foreground focus:border-brand-orange focus:outline-none"
        />
        <DeliveryLocationPicker
          location={coordinates}
          onChange={onUpdateCoordinates}
        />
        <input
          type="tel"
          placeholder="رقم الهاتف *"
          value={checkoutForm.phone}
          onChange={(e) => onUpdateField("phone", e.target.value)}
          className="w-full rounded-lg border-2 border-input bg-background p-3 text-foreground focus:border-brand-orange focus:outline-none"
        />
        <textarea
          placeholder="ملاحظات للطلب (اختياري)"
          value={checkoutForm.notes}
          onChange={(e) => onUpdateField("notes", e.target.value)}
          className="w-full resize-none rounded-lg border-2 border-input bg-background p-3 text-foreground focus:border-brand-orange focus:outline-none"
          rows={3}
        />
      </div>

      {hasPendingCheckout && (
        <div className="mb-4 rounded-lg border border-brand-whatsapp/30 bg-brand-whatsapp/10 p-3 text-sm text-foreground">
          تبقى سلتك محفوظة حتى تأكيد الإرسال. أي تعديل سينشئ رسالة واتساب جديدة.
        </div>
      )}

      <button
        onClick={() => onCheckout(deliveryFee, estimatedDelivery || DEFAULT_DELIVERY_ETA)}
        className="mb-3 w-full rounded-lg bg-brand-whatsapp py-4 font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:bg-brand-whatsapp-hover"
      >
        {hasPendingCheckout ? "إعادة الإرسال عبر واتساب" : "تأكيد الطلب عبر واتساب"}
      </button>

      {hasPendingCheckout && (
        <button
          onClick={onConfirmCheckoutSent}
          className="mb-3 w-full rounded-lg bg-brand-orange py-4 font-bold text-white transition-all duration-300 hover:bg-brand-orange-hover"
        >
          تم إرسال الطلب
        </button>
      )}

      <button
        onClick={onClearCart}
        className="w-full rounded-lg bg-secondary py-3 font-bold text-secondary-foreground transition-all duration-300 hover:bg-secondary/80"
      >
        إفراغ السلة
      </button>
    </>
  )
}
