import EditIcon from '@mui/icons-material/EditOutlined'
import { Button, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import type { Category, Subcategory, TransactionType } from '../types'
import { CategoryBadge } from './CategoryBadge'
import { CategorySelectorDialog } from './CategorySelectorDialog'
import { effectiveAppearance } from './iconCatalog'
import type { Errors, Values } from './validation'

interface Props {
  values: Values
  patch: (values: Values) => void
  errors: Errors
  categories: Category[]
  subcategories: Subcategory[]
}

export function TransactionCategoryField({ values, patch, errors, categories, subcategories }: Props) {
  const [open, setOpen] = useState(false)
  const category = categories.find((c) => c.id === values.categoryId)
  const subcategory = subcategories.find((s) => s.id === values.subcategoryId)
  const look = category ? effectiveAppearance(subcategory ?? {}, category) : null
  const label = category
    ? `${category.name}${subcategory ? ` / ${subcategory.name}` : ' (general)'}`
    : 'Elegir categoría'

  return (
    <Stack spacing={0.5}>
      <Typography variant="body2" color="text.secondary">Categoría / Subcategoría</Typography>
      <Button
        aria-label="Seleccionar categoría"
        onClick={() => setOpen(true)}
        sx={{
          justifyContent: 'flex-start', textTransform: 'none', p: 1.5, minHeight: 52,
          border: '1px solid', borderColor: errors.categoryId ? 'error.main' : 'divider',
          color: 'text.primary',
        }}
        startIcon={look ? <CategoryBadge icon={look.icon} color={look.color} size={28} /> : undefined}
      >
        <Typography variant="body2" noWrap sx={{ flexGrow: 1, textAlign: 'left' }}>{label}</Typography>
        <EditIcon fontSize="small" />
      </Button>
      {errors.categoryId && <Typography variant="caption" color="error">{errors.categoryId}</Typography>}
      <CategorySelectorDialog
        open={open}
        type={(values.type || 'EXPENSE') as TransactionType}
        categories={categories}
        subcategories={subcategories}
        selectedCategoryId={values.categoryId || null}
        selectedSubcategoryId={values.subcategoryId || null}
        onClose={() => setOpen(false)}
        onSelect={(categoryId, subcategoryId) => {
          patch({ categoryId, subcategoryId: subcategoryId ?? '' })
          setOpen(false)
        }}
      />
    </Stack>
  )
}
