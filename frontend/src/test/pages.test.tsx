import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { AccountsPage } from '../pages/AccountsPage'
import { CategoriesPage } from '../pages/CategoriesPage'
import { TransactionsPage } from '../pages/TransactionsPage'
import { mockApi } from './fixtures'
import { renderWithProviders } from './renderWithProviders'

describe('páginas con apariencia y cuenta default', () => {
  beforeEach(() => {
    Object.defineProperty(URL, 'createObjectURL', { value: vi.fn(() => 'blob:test'), configurable: true })
    Object.defineProperty(URL, 'revokeObjectURL', { value: vi.fn(), configurable: true })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  })

  afterEach(() => vi.unstubAllGlobals())

  it('preselecciona la cuenta default y usa el selector visual de categoría/subcategoría', async () => {
    const fetchMock = mockApi()
    vi.stubGlobal('fetch', fetchMock)
    renderWithProviders(<TransactionsPage />)

    await waitFor(() => expect(screen.getByText('Compra')).toBeInTheDocument())
    fireEvent.click(screen.getByRole('button', { name: 'Agregar transacción' }))

    const accountSelect = screen.getByRole('combobox', { name: 'Cuenta' })
    expect(accountSelect).toHaveTextContent('Cuenta principal')

    fireEvent.change(screen.getByLabelText('Descripción'), { target: { value: 'Almuerzo' } })
    fireEvent.change(screen.getByLabelText('Monto'), { target: { value: '120.50' } })
    fireEvent.click(screen.getByRole('button', { name: 'Seleccionar categoría' }))

    expect(screen.queryByRole('button', { name: 'Categoría Sueldo' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Categoría Comida' }))
    fireEvent.click(screen.getByRole('button', { name: 'Subcategoría Súper' }))

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Seleccionar categoría' })).toHaveTextContent('Comida / Súper'))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => {
      const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST' && String(init.body).includes('Almuerzo'))
      expect(post).toBeDefined()
      expect(JSON.parse(String(post![1]?.body))).toMatchObject({
        accountId: 'acc-default', categoryId: 'cat-food', subcategoryId: 'sub-super', amount: 120.5,
      })
    })
  })

  it('muestra badge de cuenta por defecto y permite marcar otra como default', async () => {
    const fetchMock = mockApi()
    vi.stubGlobal('fetch', fetchMock)
    renderWithProviders(<AccountsPage />)

    await waitFor(() => expect(screen.getByText('Cuenta principal')).toBeInTheDocument())
    expect(screen.getAllByText('Por defecto')).toHaveLength(2)

    const enabled = screen.getAllByRole('button', { name: 'Marcar como predeterminada' })
      .find((b) => !b.hasAttribute('disabled'))!
    expect(enabled).toBeDefined()
    fireEvent.click(enabled)

    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([url, init]) =>
        String(url).endsWith('/api/accounts/acc-1/default') && init?.method === 'PATCH')).toBe(true))
  })

  it('abre el selector visual de ícono y color al crear una categoría', async () => {
    const fetchMock = mockApi()
    vi.stubGlobal('fetch', fetchMock)
    renderWithProviders(<CategoriesPage />)

    await waitFor(() => expect(screen.getByText('Comida')).toBeInTheDocument())
    fireEvent.click(screen.getByRole('button', { name: 'Agregar categoría' }))
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Viajes' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ícono y color' }))

    fireEvent.change(screen.getByLabelText('Buscar ícono'), { target: { value: 'Automóvil' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ícono Automóvil' }))
    fireEvent.click(screen.getByRole('button', { name: 'Color Azul' }))
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Elegir ícono y color' })).not.toBeInTheDocument())
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => {
      const post = fetchMock.mock.calls.find(([, init]) => init?.method === 'POST' && String(init.body).includes('Viajes'))
      expect(post).toBeDefined()
      expect(JSON.parse(String(post![1]?.body))).toMatchObject({
        name: 'Viajes', icon: 'DirectionsCar', color: '#2980B9',
      })
    })
  })

  it('descarga el ZIP desde la barra superior y avisa si falla', async () => {
    const fetchMock = mockApi()
    vi.stubGlobal('fetch', fetchMock)
    renderWithProviders(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Exportar datos (ZIP)' }))
    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/api/export/zip'))).toBe(true))
    expect(await screen.findByText('Archivo ZIP descargado')).toBeInTheDocument()

    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ detail: 'Error de exportación' }), { status: 500 })))
    fireEvent.click(screen.getByRole('button', { name: 'Exportar datos (ZIP)' }))
    expect(await screen.findByText('Error de exportación')).toBeInTheDocument()
  })
})
