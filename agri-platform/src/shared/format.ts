import type { Metric } from './api'

const ist = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short',
})

export const formatTime = (iso: string) => ist.format(new Date(iso)) + ' IST'

export function formatValue(value: Metric['value']) {
  if (typeof value === 'number') return value.toLocaleString('en-IN')
  return new Intl.NumberFormat(value.currency === 'INR' ? 'en-IN' : 'en-GB', {
    style: 'currency', currency: value.currency, currencyDisplay: 'code',
    minimumFractionDigits: 0, maximumFractionDigits: 2,
  }).format(value.amount)
}
