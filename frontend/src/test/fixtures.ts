import { vi } from 'vitest'
import type { Account, Category, Subcategory, Transaction } from '../types'

export const accounts: Account[] = [
  { id: 'acc-1', name: 'Caja chica', type: 'CASH', initialBalance: 100, isDefault: false },
  { id: 'acc-default', name: 'Cuenta principal', type: 'BANK', initialBalance: 500, isDefault: true },
]

export const categories: Category[] = [
  { id: 'cat-food', name: 'Comida', type: 'EXPENSE', icon: 'Restaurant', color: '#E67E22' },
  { id: 'cat-other', name: 'Otros', type: 'EXPENSE', icon: 'Payments', color: '#14505C' },
  { id: 'cat-salary', name: 'Sueldo', type: 'INCOME', icon: 'MonetizationOn', color: '#1B7A4B' },
]

export const subcategories: Subcategory[] = [
  {
    id: 'sub-super', name: 'Súper', categoryId: 'cat-food',
    icon: null, color: null, effectiveIcon: 'Restaurant', effectiveColor: '#E67E22',
  },
  {
    id: 'sub-cafe', name: 'Cafetería', categoryId: 'cat-food',
    icon: 'LocalCafe', color: '#2980B9', effectiveIcon: 'LocalCafe', effectiveColor: '#2980B9',
  },
]

export const transactions: Transaction[] = [
  {
    id: 'tx-1', description: 'Compra', amount: 250.5, type: 'EXPENSE',
    date: '2026-12-15', accountId: 'acc-1', categoryId: 'cat-food', subcategoryId: 'sub-super',
  },
]

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

export function mockApi(overrides: Record<string, unknown> = {}) {
  const data: Record<string, unknown> = {
    'api/accounts': accounts,
    'api/categories': categories,
    'api/subcategories': subcategories,
    'api/transactions': transactions,
    'api/dashboard/summary': {
      totalBalance: 600, totalIncome: 0, totalExpense: 250.5,
      accounts: [{ accountId: 'acc-1', name: 'Caja chica', type: 'CASH', balance: -150.5 }],
    },
    ...overrides,
  }

  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = String(input)
    const path = url.replace(/^https?:\/\/[^/]+\//, '').split('?')[0]
    const method = init?.method ?? 'GET'

    if (method === 'PATCH' && path.startsWith('api/accounts/') && path.endsWith('/default')) {
      const id = path.split('/')[2]
      return jsonResponse({ ...accounts.find((a) => a.id === id), isDefault: true })
    }
    if (method === 'GET' && path === 'api/export/zip') {
      return new Response(new Blob(['zip-content']), {
        status: 200,
        headers: { 'Content-Disposition': 'attachment; filename="claudewallet-export-2026-12-26.zip"' },
      })
    }
    if (data[path] !== undefined) return jsonResponse(data[path])
    return jsonResponse({ title: 'No encontrado', status: 404 }, 404)
  })
}
