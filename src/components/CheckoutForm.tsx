import type { ReactNode } from 'react'
import { Banknote, Clock, CreditCard, MapPin, Phone, User, Zap } from 'lucide-react'
import type { CustomerDetails, OrderType, OrderTiming, PaymentMethod } from '../types'
import type { FieldErrors } from '../lib/validation'

type Props = {
  value: CustomerDetails
  orderType: OrderType
  errors: FieldErrors
  onChange: (patch: Partial<CustomerDetails>) => void
}

type FieldProps = {
  id: string
  label: string
  icon: ReactNode
  error?: string
  isMultiline?: boolean
  children: ReactNode
}

/** A labelled, clearly visible input box. Every field here is required, so each shows a red asterisk. */
function Field({ id, label, icon, error, isMultiline = false, children }: FieldProps) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id} className="field__label">
        {label}
        <span className="field__required" aria-hidden>
          *
        </span>
      </label>
      <div className={`field__box${isMultiline ? ' field__box--multiline' : ''}`}>
        {icon}
        {children}
      </div>
      {error && (
        <p className="field__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

type ChoiceProps<T extends string> = {
  label: string
  value: T
  options: { value: T; label: string; icon: ReactNode }[]
  onChange: (value: T) => void
}

function ChoiceRow<T extends string>({ label, value, options, onChange }: ChoiceProps<T>) {
  return (
    <div className="choice-row" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`choice-pill${value === o.value ? ' is-active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  )
}

const TIMING_OPTIONS: { value: OrderTiming; label: string; icon: ReactNode }[] = [
  { value: 'asap', label: 'بأسرع وقت', icon: <Zap size={17} aria-hidden /> },
  {
    value: 'scheduled',
    label: 'حدد وقت',
    icon: <Clock size={17} aria-hidden />,
  },
]

const PAYMENT_OPTIONS: {
  value: PaymentMethod
  label: string
  icon: ReactNode
}[] = [
  {
    value: 'cash',
    label: 'كاش عند الاستلام',
    icon: <Banknote size={17} aria-hidden />,
  },
  {
    value: 'card',
    label: 'بطاقة عند الاستلام',
    icon: <CreditCard size={17} aria-hidden />,
  },
]

export function CheckoutForm({ value, orderType, errors, onChange }: Props) {
  return (
    <section className="section section--flush" aria-labelledby="details-title">
      <h2 id="details-title" className="block-title">
        {orderType === 'delivery' ? 'بياناتك للتوصيل' : 'بياناتك للاستلام'}
      </h2>
      <div className="card form-card">
        <p className="form-hint">
          عبّي بياناتك عشان نوصلك الطلب. الحقول المعلّمة بـ <b>*</b> مطلوبة.
        </p>
        <Field id="f-name" label="الاسم" icon={<User size={19} aria-hidden />} error={errors.name}>
          <input
            id="f-name"
            aria-required="true"
            autoComplete="name"
            placeholder="اكتب اسمك هنا"
            value={value.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'f-name-error' : undefined}
            onChange={(e) => onChange({ name: e.target.value })}
          />
        </Field>
        <Field id="f-phone" label="رقم الجوال" icon={<Phone size={19} aria-hidden />} error={errors.phone}>
          <input
            id="f-phone"
            aria-required="true"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            placeholder="مثال: 0591234567"
            value={value.phone}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'f-phone-error' : undefined}
            onChange={(e) => onChange({ phone: e.target.value })}
          />
        </Field>
        {orderType === 'delivery' && (
          <Field
            id="f-address"
            label="العنوان"
            icon={<MapPin size={19} aria-hidden />}
            error={errors.address}
            isMultiline
          >
            <textarea
              id="f-address"
              aria-required="true"
              rows={2}
              autoComplete="street-address"
              placeholder="اكتب عنوانك: الحي، الشارع، رقم البناية، علامة مميزة"
              value={value.address}
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? 'f-address-error' : undefined}
              onChange={(e) => onChange({ address: e.target.value })}
            />
          </Field>
        )}
      </div>

      <h3 className="block-subtitle">وقت الطلب</h3>
      <ChoiceRow
        label="وقت الطلب"
        value={value.timing}
        options={TIMING_OPTIONS}
        onChange={(timing) => onChange({ timing })}
      />
      {value.timing === 'scheduled' && (
        <div className={`time-field${errors.scheduledTime ? ' has-error' : ''}`}>
          <label htmlFor="f-time">الساعة</label>
          <input
            id="f-time"
            type="time"
            value={value.scheduledTime}
            onChange={(e) => onChange({ scheduledTime: e.target.value })}
          />
          {errors.scheduledTime && (
            <p className="field__error" role="alert">
              {errors.scheduledTime}
            </p>
          )}
        </div>
      )}

      <h3 className="block-subtitle">طريقة الدفع</h3>
      <ChoiceRow
        label="طريقة الدفع"
        value={value.payment}
        options={PAYMENT_OPTIONS}
        onChange={(payment) => onChange({ payment })}
      />
    </section>
  )
}
