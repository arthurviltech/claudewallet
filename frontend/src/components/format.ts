const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: import.meta.env.VITE_CURRENCY || 'MXN' })
export const formatMoney = (value: number) => money.format(value)
export const accountTypes = { CASH: 'Efectivo', BANK: 'Banco', CREDIT: 'Crédito' } as const
export const transactionTypes = { INCOME: 'Ingreso', EXPENSE: 'Gasto' } as const
export const toOptions = (map: Record<string, string>) => Object.entries(map).map(([value, label]) => ({ value, label }))
export function today() {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}
