import { Stack } from '@mui/material'
import { CategoryBadge } from '../components/CategoryBadge'
import { CrudPage } from '../components/CrudPage'
import { effectiveAppearance } from '../components/iconCatalog'
import { validateSubcategory } from '../components/validation'
import { useCategories, useSubcategories } from '../hooks/useData'

export function SubcategoriesPage() {
  const { list, save, remove } = useSubcategories()
  const categories = useCategories().list.data ?? []
  const categoryOf = (id: string) => categories.find((c) => c.id === id)

  return (
    <CrudPage
      title="Subcategorías" noun="subcategoría" rows={list.data} error={list.error} validate={validateSubcategory}
      columns={[
        {
          header: 'Nombre',
          cell: (s) => {
            const look = effectiveAppearance(s, categoryOf(s.categoryId))
            return (
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <CategoryBadge icon={look.icon} color={look.color} />
                {s.name}
              </Stack>
            )
          },
        },
        { header: 'Categoría', cell: (s) => categoryOf(s.categoryId)?.name ?? '' },
      ]}
      fields={[
        { name: 'name', label: 'Nombre' },
        { name: 'categoryId', label: 'Categoría', options: () => categories.map((c) => ({ value: c.id, label: c.name })) },
        { name: 'appearance', label: 'Ícono y color', type: 'appearance', allowInherit: true },
      ]}
      toValues={(s) => ({
        name: s?.name ?? '', categoryId: s?.categoryId ?? '',
        appearance: s?.icon ?? '', appearanceColor: s?.color ?? '',
      })}
      save={(v, id) => save.mutateAsync({
        id, name: v.name, categoryId: v.categoryId,
        icon: v.appearance || null, color: v.appearanceColor || null,
      })}
      remove={(id) => remove.mutateAsync(id)}
    />
  )
}
