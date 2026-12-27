import CheckIcon from '@mui/icons-material/Check'
import SearchIcon from '@mui/icons-material/Search'
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel,
  IconButton, InputAdornment, Stack, Switch, TextField, Tooltip, Typography,
} from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import { CategoryBadge } from './CategoryBadge'
import { colorPalette, DEFAULT_COLOR, DEFAULT_ICON, iconCatalog, isHexColor } from './iconCatalog'

interface Props {
  open: boolean
  icon?: string | null
  color?: string | null
  allowInherit?: boolean
  onClose: () => void
  onSelect: (icon: string | null, color: string | null) => void
}

export function IconColorPickerDialog({ open, icon, color, allowInherit = false, onClose, onSelect }: Props) {
  const [query, setQuery] = useState('')
  const [selectedIcon, setSelectedIcon] = useState<string>(icon || DEFAULT_ICON)
  const [selectedColor, setSelectedColor] = useState<string>(color || DEFAULT_COLOR)
  const [hex, setHex] = useState<string>(color || DEFAULT_COLOR)
  const [hexError, setHexError] = useState('')
  const [inherit, setInherit] = useState(allowInherit && !icon && !color)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setSelectedIcon(icon || DEFAULT_ICON)
    setSelectedColor(color || DEFAULT_COLOR)
    setHex(color || DEFAULT_COLOR)
    setHexError('')
    setInherit(allowInherit && !icon && !color)
  }, [open, icon, color, allowInherit])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? iconCatalog.filter((i) => i.name.toLowerCase().includes(q) || i.label.toLowerCase().includes(q)) : iconCatalog
  }, [query])

  function chooseColor(value: string) {
    setSelectedColor(value.toUpperCase())
    setHex(value.toUpperCase())
    setHexError('')
  }

  function apply() {
    if (inherit) {
      onSelect(null, null)
      return
    }
    if (!isHexColor(hex)) {
      setHexError('Usa un código hexadecimal #RRGGBB')
      return
    }
    onSelect(selectedIcon || DEFAULT_ICON, hex.trim().toUpperCase())
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Elegir ícono y color</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {allowInherit && (
            <FormControlLabel
              control={<Switch checked={inherit} onChange={(e) => setInherit(e.target.checked)} />}
              label="Heredar estilo de la categoría principal"
            />
          )}
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <CategoryBadge icon={inherit ? null : selectedIcon} color={inherit ? null : selectedColor} size={40} />
            <Typography variant="body2" color="text.secondary">
              {inherit ? 'Se usará el ícono y color de la categoría padre' : `${selectedIcon} · ${selectedColor}`}
            </Typography>
          </Stack>
          <TextField
            fullWidth
            size="small"
            label="Buscar ícono"
            value={query}
            disabled={inherit}
            onChange={(e) => setQuery(e.target.value)}
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }}
          />
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(56px, 1fr))', gap: 0.5, maxHeight: 220, overflowY: 'auto', p: 0.5 }}>
            {filtered.map((opt) => {
              const Icon = opt.Icon
              const active = !inherit && selectedIcon === opt.name
              return (
                <Tooltip key={opt.name} title={`${opt.label} (${opt.name})`}>
                  <IconButton
                    aria-label={`Ícono ${opt.label}`}
                    aria-pressed={active}
                    disabled={inherit}
                    onClick={() => setSelectedIcon(opt.name)}
                    sx={{
                      border: '1px solid', borderColor: active ? selectedColor : 'divider',
                      bgcolor: active ? `${selectedColor}22` : 'transparent',
                    }}
                  >
                    <Icon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )
            })}
            {filtered.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ gridColumn: '1 / -1', p: 1 }}>Sin resultados</Typography>}
          </Box>

          <Typography variant="subtitle2">Color recomendado</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            {colorPalette.map((c) => {
              const active = !inherit && selectedColor.toUpperCase() === c.hex
              return (
                <Tooltip key={c.hex} title={`${c.label} (${c.hex})`}>
                  <IconButton
                    aria-label={`Color ${c.label}`}
                    aria-pressed={active}
                    disabled={inherit}
                    onClick={() => chooseColor(c.hex)}
                    sx={{
                      width: 34, height: 34, bgcolor: c.hex, color: '#fff',
                      border: active ? '2px solid' : '1px solid', borderColor: active ? 'text.primary' : 'divider',
                      '&:hover': { bgcolor: c.hex, opacity: 0.9 },
                    }}
                  >
                    {active && <CheckIcon fontSize="small" />}
                  </IconButton>
                </Tooltip>
              )
            })}
          </Box>
          <TextField
            size="small"
            label="Color hexadecimal"
            value={inherit ? '' : hex}
            disabled={inherit}
            error={!!hexError}
            helperText={hexError}
            onChange={(e) => { setHex(e.target.value.toUpperCase()); setHexError('') }}
            slotProps={{ htmlInput: { maxLength: 7 } }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="contained" onClick={apply}>Aplicar</Button>
      </DialogActions>
    </Dialog>
  )
}
