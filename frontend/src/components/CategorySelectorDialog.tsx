import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import SearchIcon from '@mui/icons-material/Search'
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment,
  Stack, TextField, Typography,
} from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import type { Category, Subcategory, TransactionType } from '../types'
import { CategoryBadge } from './CategoryBadge'
import { effectiveAppearance } from './iconCatalog'

interface Props {
  open: boolean
  type: TransactionType
  categories: Category[]
  subcategories: Subcategory[]
  selectedCategoryId?: string | null
  selectedSubcategoryId?: string | null
  onClose: () => void
  onSelect: (categoryId: string, subcategoryId: string | null) => void
}

export function CategorySelectorDialog({
  open, type, categories, subcategories, selectedCategoryId, selectedSubcategoryId, onClose, onSelect,
}: Props) {
  const [query, setQuery] = useState('')
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveCategoryId(null)
  }, [open])

  const subsOf = (categoryId: string) => subcategories.filter((s) => s.categoryId === categoryId)
  const activeCategory = categories.find((c) => c.id === activeCategoryId) ?? null
  const q = query.trim().toLowerCase()

  const visibleCategories = useMemo(() => categories
    .filter((c) => c.type === type)
    .filter((c) => !q || c.name.toLowerCase().includes(q) || subsOf(c.id).some((s) => s.name.toLowerCase().includes(q))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [categories, subcategories, type, q])

  const visibleSubs = useMemo(() => {
    if (!activeCategory) return []
    return subsOf(activeCategory.id)
      .filter((s) => !q || s.name.toLowerCase().includes(q) || activeCategory.name.toLowerCase().includes(q))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subcategories, activeCategory, q])

  function chooseCategory(category: Category) {
    if (subsOf(category.id).length === 0) {
      onSelect(category.id, null)
      return
    }
    setActiveCategoryId(category.id)
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {activeCategory ? (
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Button size="small" startIcon={<ArrowBackIcon />} onClick={() => { setActiveCategoryId(null); setQuery('') }}>Volver</Button>
            <Typography variant="h6" component="span">{activeCategory.name}</Typography>
          </Stack>
        ) : 'Seleccionar categoría'}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField
            fullWidth
            size="small"
            label="Buscar categorías y subcategorías"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }}
          />

          {!activeCategory && (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 1.5 }}>
              {visibleCategories.map((c) => {
                const subs = subsOf(c.id)
                const active = selectedCategoryId === c.id && !selectedSubcategoryId
                return (
                  <Button
                    key={c.id}
                    aria-label={`Categoría ${c.name}`}
                    onClick={() => chooseCategory(c)}
                    sx={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75, p: 1.5,
                      textTransform: 'none', border: '1px solid', borderColor: active ? c.color : 'divider',
                      bgcolor: active ? `${c.color}14` : 'background.paper', color: 'text.primary',
                    }}
                  >
                    <CategoryBadge icon={c.icon} color={c.color} size={42} />
                    <Typography variant="body2" noWrap sx={{ maxWidth: '100%' }}>{c.name}</Typography>
                    {subs.length > 0 && <Typography variant="caption" color="text.secondary">{subs.length} subcategorías</Typography>}
                  </Button>
                )
              })}
              {visibleCategories.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ gridColumn: '1 / -1', p: 1 }}>Sin resultados</Typography>}
            </Box>
          )}

          {activeCategory && (
            <Stack spacing={2}>
              <Button
                aria-label={`Usar ${activeCategory.name} (general)`}
                onClick={() => onSelect(activeCategory.id, null)}
                sx={{
                  justifyContent: 'flex-start', textTransform: 'none', p: 1.5,
                  border: '1px solid', borderColor: selectedCategoryId === activeCategory.id && !selectedSubcategoryId ? activeCategory.color : 'divider',
                  color: 'text.primary',
                }}
                startIcon={<CategoryBadge icon={activeCategory.icon} color={activeCategory.color} size={28} />}
              >
                Usar {activeCategory.name} (general)
              </Button>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 1.5 }}>
                {visibleSubs.map((s) => {
                  const look = effectiveAppearance(s, activeCategory)
                  const active = selectedCategoryId === activeCategory.id && selectedSubcategoryId === s.id
                  return (
                    <Button
                      key={s.id}
                      aria-label={`Subcategoría ${s.name}`}
                      onClick={() => onSelect(activeCategory.id, s.id)}
                      sx={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75, p: 1.5,
                        textTransform: 'none', border: '1px solid', borderColor: active ? look.color : 'divider',
                        bgcolor: active ? `${look.color}14` : 'background.paper', color: 'text.primary',
                      }}
                    >
                      <CategoryBadge icon={look.icon} color={look.color} size={38} />
                      <Typography variant="body2" noWrap sx={{ maxWidth: '100%' }}>{s.name}</Typography>
                    </Button>
                  )
                })}
                {visibleSubs.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ gridColumn: '1 / -1', p: 1 }}>Sin resultados</Typography>}
              </Box>
            </Stack>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
      </DialogActions>
    </Dialog>
  )
}
