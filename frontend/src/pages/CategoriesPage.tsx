import { Chip, Stack } from '@mui/material'
import { CategoryBadge } from '../components/CategoryBadge'
import { CrudPage } from '../components/CrudPage'
import { DEFAULT_COLOR, DEFAULT_ICON } from '../components/iconCatalog'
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
        {
          header: 'Nombre',
          cell: (c) => (
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <CategoryBadge icon={c.icon} color={c.color} />
              {c.name}
            </Stack>
          ),
        },
        { header: 'Tipo', cell: (c) => <Chip size="small" color={c.type === 'INCOME' ? 'success' : 'error'} label={transactionTypes[c.type]} /> },
        { header: 'Ícono y color', cell: (c) => `${c.icon} · ${c.color}` },
      ]}
      fields={[
        { name: 'name', label: 'Nombre' },
        { name: 'type', label: 'Tipo', options: () => toOptions(transactionTypes) },
        { name: 'appearance', label: 'Ícono y color', type: 'appearance' },
      ]}
      toValues={(c) => ({
        name: c?.name ?? '', type: c?.type ?? 'EXPENSE',
        appearance: c?.icon ?? DEFAULT_ICON, appearanceColor: c?.color ?? DEFAULT_COLOR,
      })}
      save={(v, id) => save.mutateAsync({
        id, name: v.name, type: v.type as TransactionType,
        icon: v.appearance || DEFAULT_ICON, color: v.appearanceColor || DEFAULT_COLOR,
      })}
      remove={(id) => remove.mutateAsync(id)}
    />
  )
}
