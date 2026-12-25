import { CrudPage } from '../components/CrudPage'
import { accountTypes, formatMoney, toOptions } from '../components/format'
import { validateAccount } from '../components/validation'
import { useAccounts } from '../hooks/useData'
import type { AccountType } from '../types'

export function AccountsPage() {
  const { list, save, remove } = useAccounts()
  return (
    <CrudPage
      title="Cuentas" noun="cuenta" rows={list.data} error={list.error} validate={validateAccount}
      columns={[
        { header: 'Nombre', cell: (a) => a.name },
        { header: 'Tipo', cell: (a) => accountTypes[a.type] },
        { header: 'Saldo inicial', cell: (a) => formatMoney(a.initialBalance), align: 'right' },
      ]}
      fields={[
        { name: 'name', label: 'Nombre' },
        { name: 'type', label: 'Tipo', options: () => toOptions(accountTypes) },
        { name: 'initialBalance', label: 'Saldo inicial', type: 'decimal' },
      ]}
      toValues={(a) => ({ name: a?.name ?? '', type: a?.type ?? 'BANK', initialBalance: String(a?.initialBalance ?? 0) })}
      save={(v, id) => save.mutateAsync({ id, name: v.name, type: v.type as AccountType, initialBalance: Number(v.initialBalance) })}
      remove={(id) => remove.mutateAsync(id)}
    />
  )
}
