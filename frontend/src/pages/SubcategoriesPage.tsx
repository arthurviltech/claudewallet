import { CrudPage } from '../components/CrudPage'
import { validateSubcategory } from '../components/validation'
import { useCategories, useSubcategories } from '../hooks/useData'

export function SubcategoriesPage() {
  const { list, save, remove } = useSubcategories()
  const categories = useCategories().list.data ?? []
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? ''

  return (
    <CrudPage
      title="Subcategorías" noun="subcategoría" rows={list.data} error={list.error} validate={validateSubcategory}
      columns={[
        { header: 'Nombre', cell: (s) => s.name },
        { header: 'Categoría', cell: (s) => categoryName(s.categoryId) },
      ]}
      fields={[
        { name: 'name', label: 'Nombre' },
        { name: 'categoryId', label: 'Categoría', options: () => categories.map((c) => ({ value: c.id, label: c.name })) },
      ]}
      toValues={(s) => ({ name: s?.name ?? '', categoryId: s?.categoryId ?? '' })}
      save={(v, id) => save.mutateAsync({ id, name: v.name, categoryId: v.categoryId })}
      remove={(id) => remove.mutateAsync(id)}
    />
  )
}
