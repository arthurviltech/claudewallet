import { MenuItem, Stack, TextField } from '@mui/material'
import type { Period } from '../types'

const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

export function PeriodFilter({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  const now = new Date()
  const current = value ?? { year: now.getFullYear(), month: now.getMonth() + 1 }
  const years = Array.from({ length: 8 }, (_, i) => now.getFullYear() + 1 - i)
  return (
    <Stack direction="row" spacing={1}>
      <TextField select size="small" label="Mes" sx={{ minWidth: 140 }} value={value?.month ?? 0}
        onChange={(e) => onChange(Number(e.target.value) ? { ...current, month: Number(e.target.value) } : null)}>
        <MenuItem value={0}>Todos</MenuItem>
        {months.map((m, i) => <MenuItem key={m} value={i + 1}>{m}</MenuItem>)}
      </TextField>
      {value && (
        <TextField select size="small" label="Año" value={value.year}
          onChange={(e) => onChange({ ...value, year: Number(e.target.value) })}>
          {years.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
        </TextField>
      )}
    </Stack>
  )
}
