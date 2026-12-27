import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import EditIcon from '@mui/icons-material/EditOutlined'
import {
  Alert, Button, Dialog, DialogActions, DialogTitle, IconButton, Paper, Skeleton, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material'
import { useState, type ReactNode } from 'react'
import { EntityDialog, type Field } from './EntityDialog'
import { useNotify } from './Notify'
import type { Errors, Values } from './validation'

interface Props<T> {
  title: string
  noun: string
  rows?: T[]
  error: Error | null
  columns: { header: string; cell: (row: T) => ReactNode; align?: 'right' }[]
  fields: Field[]
  validate: (values: Values) => Errors
  toValues: (row?: T) => Values
  save: (values: Values, id?: string) => Promise<unknown>
  remove: (id: string) => Promise<unknown>
  toolbar?: ReactNode
  rowActions?: (row: T) => ReactNode
}

export function CrudPage<T extends { id: string }>(p: Props<T>) {
  const notify = useNotify()
  const [editing, setEditing] = useState<{ row?: T } | null>(null)
  const [deleting, setDeleting] = useState<T | null>(null)

  const run = async (action: () => Promise<unknown>, done: string, close: () => void) => {
    try {
      await action()
      notify(done)
      close()
    } catch (e) {
      notify((e as Error).message, 'error')
    }
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>{p.title}</Typography>
        {p.toolbar}
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setEditing({})}>Agregar {p.noun}</Button>
      </Stack>
      {p.error && <Alert severity="error">{p.error.message}</Alert>}
      {!p.rows && !p.error && <Skeleton variant="rounded" height={180} />}
      {p.rows && (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                {p.columns.map((c) => <TableCell key={c.header} align={c.align}>{c.header}</TableCell>)}
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {p.rows.length === 0 && (
                <TableRow><TableCell colSpan={p.columns.length + 1}>No hay registros. Usa “Agregar {p.noun}” para crear uno.</TableCell></TableRow>
              )}
              {p.rows.map((row) => (
                <TableRow key={row.id} hover>
                  {p.columns.map((c) => <TableCell key={c.header} align={c.align}>{c.cell(row)}</TableCell>)}
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    {p.rowActions?.(row)}
                    <IconButton aria-label="Editar" onClick={() => setEditing({ row })}><EditIcon fontSize="small" /></IconButton>
                    <IconButton aria-label="Eliminar" onClick={() => setDeleting(row)}><DeleteIcon fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {editing && (
        <EntityDialog
          title={`${editing.row ? 'Editar' : 'Agregar'} ${p.noun}`}
          fields={p.fields}
          initial={p.toValues(editing.row)}
          validate={p.validate}
          onClose={() => setEditing(null)}
          onSubmit={(v) => run(() => p.save(v, editing.row?.id), 'Cambios guardados', () => setEditing(null))}
        />
      )}
      <Dialog open={!!deleting} onClose={() => setDeleting(null)}>
        <DialogTitle>¿Eliminar {p.noun}?</DialogTitle>
        <DialogActions>
          <Button onClick={() => setDeleting(null)}>Cancelar</Button>
          <Button color="error" variant="contained"
            onClick={() => run(() => p.remove(deleting!.id), 'Registro eliminado', () => setDeleting(null))}>
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
