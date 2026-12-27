import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CategorySelectorDialog } from '../components/CategorySelectorDialog'
import { IconColorPickerDialog } from '../components/IconColorPickerDialog'
import {
  colorPalette, DEFAULT_COLOR, DEFAULT_ICON, effectiveAppearance, iconCatalog,
  iconComponent, isHexColor, MATERIAL_ICON_NAME,
} from '../components/iconCatalog'
import { categories, subcategories } from './fixtures'

describe('catálogo de apariencia', () => {
  it('tiene nombres únicos y válidos, y resuelve herencia', () => {
    const names = iconCatalog.map((i) => i.name)
    expect(new Set(names).size).toBe(names.length)
    names.forEach((n) => expect(MATERIAL_ICON_NAME.test(n)).toBe(true))
    expect(colorPalette.every((c) => isHexColor(c.hex))).toBe(true)
    expect(DEFAULT_ICON).toBe('Payments')
    expect(isHexColor(DEFAULT_COLOR)).toBe(true)
    expect(isHexColor('#e67e22')).toBe(true)
    expect(isHexColor('rojo')).toBe(false)
    expect(iconComponent('Restaurant')).toBe(iconCatalog.find((i) => i.name === 'Restaurant')?.Icon)
    expect(effectiveAppearance(subcategories[0], categories[0]))
      .toEqual({ icon: 'Restaurant', color: '#E67E22' })
    expect(effectiveAppearance(subcategories[1], categories[0]))
      .toEqual({ icon: 'LocalCafe', color: '#2980B9' })
  })
})

describe('selector visual de ícono y color', () => {
  it('busca, elige ícono y swatch, y aplica', () => {
    const onSelect = vi.fn()
    render(<IconColorPickerDialog open icon="Payments" color="#14505C"
      onClose={() => {}} onSelect={onSelect} />)
    fireEvent.change(screen.getByLabelText('Buscar ícono'), { target: { value: 'Restaurante' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ícono Restaurante' }))
    fireEvent.click(screen.getByRole('button', { name: 'Color Naranja' }))
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }))
    expect(onSelect).toHaveBeenCalledWith('Restaurant', '#E67E22')
  })

  it('permite heredar estilo de la categoría padre', () => {
    const onSelect = vi.fn()
    render(<IconColorPickerDialog open allowInherit icon="Payments" color="#14505C"
      onClose={() => {}} onSelect={onSelect} />)
    fireEvent.click(screen.getByRole('switch', { name: 'Heredar estilo de la categoría principal' }))
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }))
    expect(onSelect).toHaveBeenCalledWith(null, null)
  })

  it('rechaza un color hexadecimal inválido', () => {
    const onSelect = vi.fn()
    render(<IconColorPickerDialog open onClose={() => {}} onSelect={onSelect} />)
    fireEvent.change(screen.getByLabelText('Color hexadecimal'), { target: { value: '#XYZ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar' }))
    expect(screen.getByText('Usa un código hexadecimal #RRGGBB')).toBeInTheDocument()
    expect(onSelect).not.toHaveBeenCalled()
  })
})

describe('selector visual de categoría/subcategoría en 2 pasos', () => {
  it('filtra por tipo y selecciona en 1 clic si no tiene subcategorías', () => {
    const onSelect = vi.fn()
    render(<CategorySelectorDialog open type="EXPENSE" categories={categories}
      subcategories={subcategories} onClose={() => {}} onSelect={onSelect} />)
    expect(screen.queryByRole('button', { name: 'Categoría Sueldo' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Categoría Otros' }))
    expect(onSelect).toHaveBeenCalledWith('cat-other', null)
  })

  it('hace drill-down a subcategorías y permite usar la categoría general o volver', () => {
    const onSelect = vi.fn()
    render(<CategorySelectorDialog open type="EXPENSE" categories={categories}
      subcategories={subcategories} onClose={() => {}} onSelect={onSelect} />)
    fireEvent.click(screen.getByRole('button', { name: 'Categoría Comida' }))
    expect(screen.getByRole('button', { name: 'Usar Comida (general)' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Volver' }))
    expect(screen.getByRole('button', { name: 'Categoría Comida' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Categoría Comida' }))
    fireEvent.click(screen.getByRole('button', { name: 'Usar Comida (general)' }))
    expect(onSelect).toHaveBeenCalledWith('cat-food', null)

    fireEvent.click(screen.getByRole('button', { name: 'Volver' }))
    fireEvent.click(screen.getByRole('button', { name: 'Categoría Comida' }))
    fireEvent.click(screen.getByRole('button', { name: 'Subcategoría Súper' }))
    expect(onSelect).toHaveBeenCalledWith('cat-food', 'sub-super')
  })

  it('filtra en vivo categorías y subcategorías con el buscador', () => {
    const onSelect = vi.fn()
    render(<CategorySelectorDialog open type="EXPENSE" categories={categories}
      subcategories={subcategories} onClose={() => {}} onSelect={onSelect} />)
    fireEvent.change(screen.getByLabelText('Buscar categorías y subcategorías'), { target: { value: 'cafeter' } })
    expect(screen.getByRole('button', { name: 'Categoría Comida' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Categoría Otros' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Categoría Comida' }))
    expect(screen.getByRole('button', { name: 'Subcategoría Cafetería' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Subcategoría Súper' })).not.toBeInTheDocument()
  })
})
