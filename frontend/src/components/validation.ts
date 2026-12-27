import { MATERIAL_ICON_NAME } from './iconCatalog'

export type Values = Record<string, string>
export type Errors = Record<string, string>

const required = (values: Values, errors: Errors, ...keys: string[]) =>
  keys.forEach((k) => { if (!values[k]?.trim()) errors[k] = 'Campo obligatorio' })

const decimals = /^-?\d+(\.\d{1,2})?$/
const hexColor = /^#[0-9A-Fa-f]{6}$/

function checkAppearance(v: Values, e: Errors, name: string): void {
  const icon = v[name]?.trim() ?? ''
  const color = v[`${name}Color`]?.trim() ?? ''
  if (!icon && !color) return // se aplican defaults o herencia
  if (!icon) e[name] = 'Elige un ícono'
  else if (!MATERIAL_ICON_NAME.test(icon)) e[name] = 'Nombre de ícono inválido'
  if (!color) e[`${name}Color`] = 'Elige un color'
  else if (!hexColor.test(color)) e[`${name}Color`] = 'Usa un color hexadecimal #RRGGBB'
}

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
  checkAppearance(v, e, 'appearance')
  return e
}

export function validateSubcategory(v: Values): Errors {
  const e: Errors = {}
  required(v, e, 'name', 'categoryId')
  checkAppearance(v, e, 'appearance')
  return e
}

export function validateTransaction(v: Values): Errors {
  const e: Errors = {}
  required(v, e, 'description', 'amount', 'type', 'date', 'accountId', 'categoryId')
  if (!e.amount && !decimals.test(v.amount)) e.amount = 'Usa un número con máximo 2 decimales'
  else if (!e.amount && Number(v.amount) <= 0) e.amount = 'El monto debe ser mayor que 0'
  return e
}
