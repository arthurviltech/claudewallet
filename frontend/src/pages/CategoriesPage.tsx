import { Chip } from '@mui/material'
import { CrudPage } from '../components/CrudPage'
import { toOptions, transactionTypes } from '../components/format'
import { validateCategory } from '../components/validation'
import { useCategories } from '../hooks/useData'
import type { TransactionType } from '../types'

export function CategoriesPage() {
  const { list, save, remove } = useCategories()
  return (
    <CrudPage
      title="Categorías" noun="categoría" rows={list.data} error={list.error} validate={validateCategory}
      columns={[
        { header: 'Nombre', cell: (c) => c.name },
        { header: 'Tipo', cell: (c) => <Chip size="small" color={c.type === 'INCOME' ? 'success' : 'error'} label={transactionTypes[c.type]} /> },
      ]}
      fields={[
        { name: 'name', label: 'Nombre' },
        { name: 'type', label: 'Tipo', options: () => toOptions(transactionTypes) },
      ]}
      toValues={(c) => ({ name: c?.name ?? '', type: c?.type ?? 'EXPENSE' })}
      save={(v, id) => save.mutateAsync({ id, name: v.name, type: v.type as TransactionType })}
      remove={(id) => remove.mutateAsync(id)}
    />
  )
}
