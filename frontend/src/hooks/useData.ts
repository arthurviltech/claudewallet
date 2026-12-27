import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { periodQuery, request } from '../api/client'
import type { Account, Category, Period, Subcategory, Summary, Transaction } from '../types'

/** Cualquier cambio invalida todo: cuentas, categorías, movimientos y dashboard se relacionan. */
function useCrud<T extends { id: string }>(resource: string) {
  const client = useQueryClient()
  const onSuccess = () => client.invalidateQueries()
  return {
    save: useMutation({
      mutationFn: ({ id, ...body }: { id?: string } & Record<string, unknown>) =>
        request<T>(id ? `${resource}/${id}` : resource, id ? 'PUT' : 'POST', body),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: (id: string) => request<void>(`${resource}/${id}`, 'DELETE'), onSuccess }),
  }
}

export function useAccounts() {
  const client = useQueryClient()
  const list = useQuery({ queryKey: ['accounts'], queryFn: () => request<Account[]>('accounts') })
  const setDefault = useMutation({
    mutationFn: (id: string) => request<Account>(`accounts/${id}/default`, 'PATCH'),
    onSuccess: () => client.invalidateQueries(),
  })
  return { list, setDefault, ...useCrud<Account>('accounts') }
}

export function useCategories() {
  const list = useQuery({ queryKey: ['categories'], queryFn: () => request<Category[]>('categories') })
  return { list, ...useCrud<Category>('categories') }
}

export function useSubcategories(categoryId?: string) {
  const list = useQuery({
    queryKey: ['subcategories', categoryId ?? 'all'],
    queryFn: () => request<Subcategory[]>(`subcategories${categoryId ? `?categoryId=${categoryId}` : ''}`),
  })
  return { list, ...useCrud<Subcategory>('subcategories') }
}

export function useTransactions(period: Period) {
  const list = useQuery({
    queryKey: ['transactions', period],
    queryFn: () => request<Transaction[]>(`transactions${periodQuery(period)}`),
  })
  return { list, ...useCrud<Transaction>('transactions') }
}

export function useDashboardSummary(period: Period) {
  return useQuery({
    queryKey: ['summary', period],
    queryFn: () => request<Summary>(`dashboard/summary${periodQuery(period)}`),
  })
}
