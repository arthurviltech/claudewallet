import { Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { CategoryBadge } from '../components/CategoryBadge'
import { CrudPage } from '../components/CrudPage'
import { formatMoney, today, toOptions, transactionTypes } from '../components/format'
import { effectiveAppearance } from '../components/iconCatalog'
import { PeriodFilter } from '../components/PeriodFilter'
import { TransactionCategoryField } from '../components/TransactionCategoryField'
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
  const defaultAccountId = accounts.find((a) => a.isDefault)?.id ?? accounts[0]?.id ?? ''

  return (
    <CrudPage
      title="Transacciones" noun="transacción" rows={list.data} error={list.error} validate={validateTransaction}
      toolbar={<PeriodFilter value={period} onChange={setPeriod} />}
      columns={[
        { header: 'Fecha', cell: (t) => t.date },
        { header: 'Descripción', cell: (t) => t.description },
        { header: 'Cuenta', cell: (t) => nameOf(accounts, t.accountId) },
        {
          header: 'Categoría',
          cell: (t) => {
            const category = categories.find((c) => c.id === t.categoryId)
            const sub = t.subcategoryId ? subcategories.find((s) => s.id === t.subcategoryId) : undefined
            const look = category ? effectiveAppearance(sub ?? {}, category) : null
            const label = `${nameOf(categories, t.categoryId)}${sub ? ` / ${sub.name}` : ''}`
            return (
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                {look && <CategoryBadge icon={look.icon} color={look.color} size={26} />}
                {label}
              </Stack>
            )
          },
        },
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
        { name: 'accountId', label: 'Cuenta', options: () => accounts.map((a) => ({ value: a.id, label: a.name })) },
        {
          name: 'categoryId', label: 'Categoría / Subcategoría', type: 'custom',
          render: (values, patch, errors) => (
            <TransactionCategoryField
              values={values} patch={patch} errors={errors}
              categories={categories} subcategories={subcategories}
            />
          ),
        },
      ]}
      toValues={(t) => ({
        description: t?.description ?? '', amount: t ? String(t.amount) : '', date: t?.date ?? today(),
        type: t?.type ?? 'EXPENSE', accountId: t?.accountId ?? defaultAccountId,
        categoryId: t?.categoryId ?? '', subcategoryId: t?.subcategoryId ?? '',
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
