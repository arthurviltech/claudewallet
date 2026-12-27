import EditIcon from '@mui/icons-material/EditOutlined'
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel,
  MenuItem, Stack, Switch, TextField, Typography,
} from '@mui/material'
import { useState, type FormEvent, type ReactNode } from 'react'
import { CategoryBadge } from './CategoryBadge'
import { IconColorPickerDialog } from './IconColorPickerDialog'
import type { Errors, Values } from './validation'

export interface Field {
  name: string
  label: string
  type?: 'text' | 'date' | 'decimal' | 'appearance' | 'switch' | 'custom'
  options?: (values: Values) => { value: string; label: string }[]
  /** Campos que se vacían al cambiar este. */
  resets?: string[]
  /** Para tipo 'appearance': permite heredarlo de la categoría padre (valores vacíos). */
  allowInherit?: boolean
  /** Para tipo 'custom': renderiza un control propio dentro del formulario. */
  render?: (values: Values, patch: (values: Values) => void, errors: Errors) => ReactNode
}

interface Props {
  title: string
  fields: Field[]
  initial: Values
  validate: (values: Values) => Errors
  onSubmit: (values: Values) => Promise<void>
  onClose: () => void
}

export function EntityDialog({ title, fields, initial, validate, onSubmit, onClose }: Props) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [pickerField, setPickerField] = useState<string | null>(null)

  const patch = (next: Values) => setValues((v) => ({ ...v, ...next }))

  async function submit(event: FormEvent) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    await onSubmit(values).finally(() => setSaving(false))
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={submit} noValidate>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {fields.map((f) => {
              if (f.type === 'custom') return <Box key={f.name}>{f.render?.(values, patch, errors)}</Box>

              if (f.type === 'appearance') {
                const icon = values[f.name] || null
                const color = values[`${f.name}Color`] || null
                const inherit = !!f.allowInherit && !icon && !color
                return (
                  <Stack key={f.name} spacing={0.5}>
                    <Typography variant="body2" color="text.secondary">{f.label}</Typography>
                    <Button
                      aria-label={f.label}
                      onClick={() => setPickerField(f.name)}
                      sx={{ justifyContent: 'flex-start', textTransform: 'none', p: 1.5, border: '1px solid', borderColor: errors[f.name] || errors[`${f.name}Color`] ? 'error.main' : 'divider', color: 'text.primary' }}
                      startIcon={<CategoryBadge icon={inherit ? null : icon} color={inherit ? null : color} size={28} />}
                    >
                      <Stack sx={{ alignItems: 'flex-start' }}>
                        <Typography variant="body2">
                          {inherit ? 'Heredar de la categoría principal' : icon || 'Elegir ícono y color'}
                        </Typography>
                        {!inherit && color && <Typography variant="caption" color="text.secondary">{color}</Typography>}
                      </Stack>
                      <EditIcon fontSize="small" sx={{ ml: 'auto' }} />
                    </Button>
                    {(errors[f.name] || errors[`${f.name}Color`]) &&
                      <Typography variant="caption" color="error">{errors[f.name] || errors[`${f.name}Color`]}</Typography>}
                  </Stack>
                )
              }

              if (f.type === 'switch') {
                return (
                  <FormControlLabel key={f.name}
                    control={
                      <Switch
                        checked={values[f.name] === 'true'}
                        onChange={(e) => patch({ [f.name]: String(e.target.checked) })}
                      />
                    }
                    label={f.label}
                  />
                )
              }

              return (
                <TextField
                  key={f.name}
                  label={f.label}
                  select={!!f.options}
                  type={f.type === 'date' ? 'date' : 'text'}
                  value={values[f.name] ?? ''}
                  error={!!errors[f.name]}
                  helperText={errors[f.name]}
                  slotProps={{
                    inputLabel: f.type === 'date' ? { shrink: true } : undefined,
                    htmlInput: f.type === 'decimal' ? { inputMode: 'decimal' } : undefined,
                  }}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, ...Object.fromEntries((f.resets ?? []).map((k) => [k, ''])), [f.name]: e.target.value }))
                  }
                >
                  {f.options?.(values).map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                </TextField>
              )
            })}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" loading={saving}>Guardar</Button>
        </DialogActions>
      </form>
      {pickerField && (
        <IconColorPickerDialog
          open
          icon={values[pickerField] || null}
          color={values[`${pickerField}Color`] || null}
          allowInherit={fields.find((f) => f.name === pickerField)?.allowInherit}
          onClose={() => setPickerField(null)}
          onSelect={(icon, color) => {
            patch({ [pickerField]: icon ?? '', [`${pickerField}Color`]: color ?? '' })
            setPickerField(null)
          }}
        />
      )}
    </Dialog>
  )
}
