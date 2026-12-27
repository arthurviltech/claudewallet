import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import { Chip, IconButton, Tooltip } from '@mui/material'
import { CrudPage } from '../components/CrudPage'
import { accountTypes, formatMoney, toOptions } from '../components/format'
import { useNotify } from '../components/Notify'
import { validateAccount } from '../components/validation'
import { useAccounts } from '../hooks/useData'
import type { AccountType } from '../types'

export function AccountsPage() {
  const { list, save, remove, setDefault } = useAccounts()
  const notify = useNotify()

  const markDefault = async (id: string) => {
    try {
      await setDefault.mutateAsync(id)
      notify('Cuenta predeterminada actualizada')
    } catch (e) {
      notify((e as Error).message, 'error')
    }
  }

  return (
    <CrudPage
      title="Cuentas" noun="cuenta" rows={list.data} error={list.error} validate={validateAccount}
      columns={[
        { header: 'Nombre', cell: (a) => a.name },
        { header: 'Tipo', cell: (a) => accountTypes[a.type] },
        { header: 'Saldo inicial', cell: (a) => formatMoney(a.initialBalance), align: 'right' },
        {
          header: 'Por defecto',
          cell: (a) => a.isDefault
            ? <Chip size="small" color="warning" icon={<StarIcon />} label="Por defecto" />
            : null,
        },
      ]}
      rowActions={(a) => (
        <Tooltip title="Marcar como predeterminada">
          <span>
            <IconButton aria-label="Marcar como predeterminada" disabled={a.isDefault} onClick={() => markDefault(a.id)}>
              <StarBorderIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      )}
      fields={[
        { name: 'name', label: 'Nombre' },
        { name: 'type', label: 'Tipo', options: () => toOptions(accountTypes) },
        { name: 'initialBalance', label: 'Saldo inicial', type: 'decimal' },
        { name: 'isDefault', label: 'Cuenta por defecto', type: 'switch' },
      ]}
      toValues={(a) => ({
        name: a?.name ?? '', type: a?.type ?? 'BANK',
        initialBalance: String(a?.initialBalance ?? 0), isDefault: String(a?.isDefault ?? false),
      })}
      save={(v, id) => save.mutateAsync({
        id, name: v.name, type: v.type as AccountType,
        initialBalance: Number(v.initialBalance), isDefault: v.isDefault === 'true',
      })}
      remove={(id) => remove.mutateAsync(id)}
    />
  )
}
