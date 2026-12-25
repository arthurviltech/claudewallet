import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material'
import { useState, type FormEvent } from 'react'
import type { Errors, Values } from './validation'

export interface Field {
  name: string
  label: string
  type?: 'text' | 'date' | 'decimal'
  options?: (values: Values) => { value: string; label: string }[]
  /** Campos que se vacían al cambiar este. */
  resets?: string[]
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
            {fields.map((f) => (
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
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" loading={saving}>Guardar</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
