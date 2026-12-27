import { Typography } from '@mui/material'
import { useState } from 'react'
import { CrudPage } from '../components/CrudPage'
import { formatMoney, today, toOptions, transactionTypes } from '../components/format'
import { PeriodFilter } from '../components/PeriodFilter'
import { validateTransaction } from '../components/validation'
import { useAccounts, useCategories, useSubcategories, useTransactions } from '../hooks/useData'
import type { Period, TransactionType } from '../types'

export function TransactionsPage() {
  const [period, setPeriod] = useState<Period>(null)
  const { list, save, remove } = useTransactions(period)
  const accounts = useAccounts().list.data ?? []
  const categories = useCategories().list.data ?? []
  const subcategories = useSubcategories().list.data ?? []
  const nameOf = (items: { id: string; name: string }[], id: string) => items.find((i) => i.id === id)?.name ?? ''
  const asOptions = (items: { id: string; name: string }[]) => items.map((i) => ({ value: i.id, label: i.name }))

  return (
    <CrudPage
      title="Transacciones" noun="transacción" rows={list.data} error={list.error} validate={validateTransaction}
      toolbar={<PeriodFilter value={period} onChange={setPeriod} />}
      columns={[
        { header: 'Fecha', cell: (t) => t.date },
        { header: 'Descripción', cell: (t) => t.description },
        { header: 'Cuenta', cell: (t) => nameOf(accounts, t.accountId) },
        { header: 'Categoría', cell: (t) => nameOf(categories, t.categoryId) },
        { header: 'Subcategoría', cell: (t) => t.subcategoryId ? nameOf(subcategories, t.subcategoryId) : '-' },
        { header: 'Tipo', cell: (t) => transactionTypes[t.type] },
        {
          header: 'Monto', align: 'right',
          cell: (t) => <Typography color={t.type === 'INCOME' ? 'success.main' : 'error.main'}>{formatMoney(t.amount)}</Typography>,
        },
      ]}
      fields={[
        { name: 'description', label: 'Descripción' },
        { name: 'amount', label: 'Monto', type: 'decimal' },
        { name: 'date', label: 'Fecha', type: 'date' },
        { name: 'type', label: 'Tipo', options: () => toOptions(transactionTypes), resets: ['categoryId', 'subcategoryId'] },
        { name: 'accountId', label: 'Cuenta', options: () => asOptions(accounts) },
        { name: 'categoryId', label: 'Categoría', options: (v) => asOptions(categories.filter((c) => c.type === v.type)), resets: ['subcategoryId'] },
        {
          name: 'subcategoryId',
          label: 'Subcategoría (opcional)',
          options: (v) => [{ value: '', label: 'Sin subcategoría' }, ...asOptions(subcategories.filter((s) => s.categoryId === v.categoryId))],
        },
      ]}
      toValues={(t) => ({
        description: t?.description ?? '', amount: t ? String(t.amount) : '', date: t?.date ?? today(),
        type: t?.type ?? 'EXPENSE', accountId: t?.accountId ?? '', categoryId: t?.categoryId ?? '', subcategoryId: t?.subcategoryId ?? '',
      })}
      save={(v, id) => save.mutateAsync({
        id, description: v.description, amount: Number(v.amount), date: v.date,
        type: v.type as TransactionType, accountId: v.accountId, categoryId: v.categoryId,
        subcategoryId: v.subcategoryId || null,
      })}
      remove={(id) => remove.mutateAsync(id)}
    />
  )
}
