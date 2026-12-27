import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { periodQuery } from '../api/client'
import { EntityDialog } from '../components/EntityDialog'
import { formatMoney } from '../components/format'
import { PeriodFilter } from '../components/PeriodFilter'
import { SummaryCards } from '../components/SummaryCards'
import { validateSubcategory, validateTransaction } from '../components/validation'

describe('filtro por mes', () => {
  it('arma la query y la omite para "Todos"', () => {
    expect(periodQuery({ year: 2026, month: 12 })).toBe('?year=2026&month=12')
    expect(periodQuery(null)).toBe('')
  })
  it('emite null al elegir Todos', () => {
    const onChange = vi.fn()
    render(<PeriodFilter value={{ year: 2026, month: 12 }} onChange={onChange} />)
    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Mes' }))
    fireEvent.click(within(screen.getByRole('listbox')).getByText('Todos'))
    expect(onChange).toHaveBeenCalledWith(null)
  })
})

it('muestra las tarjetas de resumen', () => {
  render(<SummaryCards summary={{
    totalBalance: 1500, totalIncome: 2000, totalExpense: 500,
    accounts: [{ accountId: '1', name: 'Nómina', type: 'BANK', balance: 1500 }],
  }} />)
  expect(screen.getByText('Balance total')).toBeInTheDocument()
  expect(screen.getByText(formatMoney(2000))).toBeInTheDocument()
  expect(screen.getByText('Nómina')).toBeInTheDocument()
})

it('no envía un formulario con monto 0', () => {
  const onSubmit = vi.fn()
  render(<EntityDialog title="Prueba" fields={[{ name: 'amount', label: 'Monto' }]} onClose={() => {}} onSubmit={onSubmit}
    initial={{ description: 'x', amount: '0', type: 'EXPENSE', date: '2026-12-01', accountId: 'a', categoryId: 'c' }}
    validate={validateTransaction} />)
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
  expect(screen.getByText('El monto debe ser mayor que 0')).toBeInTheDocument()
  expect(onSubmit).not.toHaveBeenCalled()
})

it('valida subcategoría con categoría obligatoria', () => {
  expect(validateSubcategory({ name: 'Super', categoryId: '' }).categoryId).toBe('Campo obligatorio')
  expect(validateSubcategory({ name: 'Super', categoryId: 'cat-1' })).toEqual({})
})
