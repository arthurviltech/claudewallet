export type Values = Record<string, string>
export type Errors = Record<string, string>

const required = (values: Values, errors: Errors, ...keys: string[]) =>
  keys.forEach((k) => { if (!values[k]?.trim()) errors[k] = 'Campo obligatorio' })

const decimals = /^-?\d+(\.\d{1,2})?$/

export function validateAccount(v: Values): Errors {
  const e: Errors = {}
  required(v, e, 'name', 'type', 'initialBalance')
  if (!e.initialBalance && !decimals.test(v.initialBalance)) e.initialBalance = 'Usa un número con máximo 2 decimales'
  else if (v.type === 'CASH' && Number(v.initialBalance) < 0) e.initialBalance = 'El efectivo no puede ser negativo'
  return e
}

export function validateCategory(v: Values): Errors {
  const e: Errors = {}
  required(v, e, 'name', 'type')
  return e
}

export function validateSubcategory(v: Values): Errors {
  const e: Errors = {}
  required(v, e, 'name', 'categoryId')
  return e
}

export function validateTransaction(v: Values): Errors {
  const e: Errors = {}
  required(v, e, 'description', 'amount', 'type', 'date', 'accountId', 'categoryId')
  if (!e.amount && !decimals.test(v.amount)) e.amount = 'Usa un número con máximo 2 decimales'
  else if (!e.amount && Number(v.amount) <= 0) e.amount = 'El monto debe ser mayor que 0'
  return e
}
