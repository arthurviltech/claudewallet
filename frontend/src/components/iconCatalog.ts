import type { ComponentType } from 'react'
import type { SvgIconProps } from '@mui/material/SvgIcon'
import AccountBalance from '@mui/icons-material/AccountBalance'
import AccountBalanceWallet from '@mui/icons-material/AccountBalanceWallet'
import ArrowDownward from '@mui/icons-material/ArrowDownward'
import ArrowUpward from '@mui/icons-material/ArrowUpward'
import AttachMoney from '@mui/icons-material/AttachMoney'
import AutoAwesome from '@mui/icons-material/AutoAwesome'
import BarChart from '@mui/icons-material/BarChart'
import Bed from '@mui/icons-material/Bed'
import Book from '@mui/icons-material/Book'
import Bolt from '@mui/icons-material/Bolt'
import BrunchDining from '@mui/icons-material/BrunchDining'
import Build from '@mui/icons-material/Build'
import Business from '@mui/icons-material/Business'
import Cake from '@mui/icons-material/Cake'
import CalendarMonth from '@mui/icons-material/CalendarMonth'
import Camera from '@mui/icons-material/Camera'
import CardGiftcard from '@mui/icons-material/CardGiftcard'
import Category from '@mui/icons-material/Category'
import Celebration from '@mui/icons-material/Celebration'
import CheckCircle from '@mui/icons-material/CheckCircle'
import ChildCare from '@mui/icons-material/ChildCare'
import CleaningServices from '@mui/icons-material/CleaningServices'
import Computer from '@mui/icons-material/Computer'
import Construction from '@mui/icons-material/Construction'
import CreditCard from '@mui/icons-material/CreditCard'
import DirectionsBus from '@mui/icons-material/DirectionsBus'
import DirectionsCar from '@mui/icons-material/DirectionsCar'
import DirectionsWalk from '@mui/icons-material/DirectionsWalk'
import Domain from '@mui/icons-material/Domain'
import Favorite from '@mui/icons-material/Favorite'
import Fastfood from '@mui/icons-material/Fastfood'
import FitnessCenter from '@mui/icons-material/FitnessCenter'
import Flag from '@mui/icons-material/Flag'
import Headphones from '@mui/icons-material/Headphones'
import Home from '@mui/icons-material/Home'
import Hotel from '@mui/icons-material/Hotel'
import Icecream from '@mui/icons-material/Icecream'
import Kitchen from '@mui/icons-material/Kitchen'
import Laptop from '@mui/icons-material/Laptop'
import Lightbulb from '@mui/icons-material/Lightbulb'
import LocalBar from '@mui/icons-material/LocalBar'
import LocalCafe from '@mui/icons-material/LocalCafe'
import LocalFlorist from '@mui/icons-material/LocalFlorist'
import LocalGroceryStore from '@mui/icons-material/LocalGroceryStore'
import LocalPharmacy from '@mui/icons-material/LocalPharmacy'
import LocalPizza from '@mui/icons-material/LocalPizza'
import LunchDining from '@mui/icons-material/LunchDining'
import MedicalServices from '@mui/icons-material/MedicalServices'
import MonetizationOn from '@mui/icons-material/MonetizationOn'
import MoreHoriz from '@mui/icons-material/MoreHoriz'
import Movie from '@mui/icons-material/Movie'
import MusicNote from '@mui/icons-material/MusicNote'
import OutdoorGrill from '@mui/icons-material/OutdoorGrill'
import Palette from '@mui/icons-material/Palette'
import Park from '@mui/icons-material/Park'
import Payments from '@mui/icons-material/Payments'
import Pets from '@mui/icons-material/Pets'
import Phone from '@mui/icons-material/Phone'
import PieChart from '@mui/icons-material/PieChart'
import ReceiptLong from '@mui/icons-material/ReceiptLong'
import Restaurant from '@mui/icons-material/Restaurant'
import Savings from '@mui/icons-material/Savings'
import School from '@mui/icons-material/School'
import ShoppingBag from '@mui/icons-material/ShoppingBag'
import ShoppingCart from '@mui/icons-material/ShoppingCart'
import Smartphone from '@mui/icons-material/Smartphone'
import SportsEsports from '@mui/icons-material/SportsEsports'
import Star from '@mui/icons-material/Star'
import Storefront from '@mui/icons-material/Storefront'
import Summarize from '@mui/icons-material/Summarize'
import Train from '@mui/icons-material/Train'
import TrendingUp from '@mui/icons-material/TrendingUp'
import Tv from '@mui/icons-material/Tv'
import VolunteerActivism from '@mui/icons-material/VolunteerActivism'
import WaterDrop from '@mui/icons-material/WaterDrop'
import Wifi from '@mui/icons-material/Wifi'
import Weekend from '@mui/icons-material/Weekend'
import Work from '@mui/icons-material/Work'

export interface IconOption {
  name: string
  label: string
  Icon: ComponentType<SvgIconProps>
}

export interface ColorOption {
  hex: string
  label: string
}

export const DEFAULT_ICON = 'Payments'
export const DEFAULT_COLOR = '#14505C'

export const iconCatalog: readonly IconOption[] = [
  { name: 'Restaurant', label: 'Restaurante', Icon: Restaurant },
  { name: 'LunchDining', label: 'Comida', Icon: LunchDining },
  { name: 'BrunchDining', label: 'Desayuno', Icon: BrunchDining },
  { name: 'Fastfood', label: 'Comida rápida', Icon: Fastfood },
  { name: 'LocalPizza', label: 'Pizza', Icon: LocalPizza },
  { name: 'OutdoorGrill', label: 'Barbacoa', Icon: OutdoorGrill },
  { name: 'LocalCafe', label: 'Café', Icon: LocalCafe },
  { name: 'LocalBar', label: 'Bar', Icon: LocalBar },
  { name: 'Cake', label: 'Postres', Icon: Cake },
  { name: 'Icecream', label: 'Helados', Icon: Icecream },
  { name: 'LocalGroceryStore', label: 'Supermercado', Icon: LocalGroceryStore },
  { name: 'ShoppingCart', label: 'Carrito', Icon: ShoppingCart },
  { name: 'ShoppingBag', label: 'Compras', Icon: ShoppingBag },
  { name: 'Storefront', label: 'Tienda', Icon: Storefront },
  { name: 'Kitchen', label: 'Cocina', Icon: Kitchen },
  { name: 'DirectionsCar', label: 'Automóvil', Icon: DirectionsCar },
  { name: 'DirectionsBus', label: 'Transporte público', Icon: DirectionsBus },
  { name: 'Train', label: 'Tren / Metro', Icon: Train },
  { name: 'DirectionsWalk', label: 'Caminata', Icon: DirectionsWalk },
  { name: 'Home', label: 'Hogar', Icon: Home },
  { name: 'Domain', label: 'Edificio / Renta', Icon: Domain },
  { name: 'Bed', label: 'Alojamiento', Icon: Bed },
  { name: 'Hotel', label: 'Hotel', Icon: Hotel },
  { name: 'Weekend', label: 'Vacaciones', Icon: Weekend },
  { name: 'Bolt', label: 'Electricidad', Icon: Bolt },
  { name: 'WaterDrop', label: 'Agua', Icon: WaterDrop },
  { name: 'Wifi', label: 'Internet', Icon: Wifi },
  { name: 'Phone', label: 'Teléfono', Icon: Phone },
  { name: 'MedicalServices', label: 'Salud', Icon: MedicalServices },
  { name: 'LocalPharmacy', label: 'Farmacia', Icon: LocalPharmacy },
  { name: 'Favorite', label: 'Bienestar', Icon: Favorite },
  { name: 'FitnessCenter', label: 'Deporte / Gimnasio', Icon: FitnessCenter },
  { name: 'Pets', label: 'Mascotas', Icon: Pets },
  { name: 'ChildCare', label: 'Hijos', Icon: ChildCare },
  { name: 'School', label: 'Educación', Icon: School },
  { name: 'Book', label: 'Libros', Icon: Book },
  { name: 'Work', label: 'Trabajo', Icon: Work },
  { name: 'Business', label: 'Negocio', Icon: Business },
  { name: 'Payments', label: 'Pagos', Icon: Payments },
  { name: 'AccountBalance', label: 'Banco', Icon: AccountBalance },
  { name: 'AccountBalanceWallet', label: 'Billetera', Icon: AccountBalanceWallet },
  { name: 'CreditCard', label: 'Tarjeta', Icon: CreditCard },
  { name: 'AttachMoney', label: 'Efectivo', Icon: AttachMoney },
  { name: 'MonetizationOn', label: 'Ingreso', Icon: MonetizationOn },
  { name: 'Savings', label: 'Ahorro', Icon: Savings },
  { name: 'TrendingUp', label: 'Inversión', Icon: TrendingUp },
  { name: 'ReceiptLong', label: 'Recibos / Facturas', Icon: ReceiptLong },
  { name: 'Movie', label: 'Cine / Series', Icon: Movie },
  { name: 'MusicNote', label: 'Música', Icon: MusicNote },
  { name: 'SportsEsports', label: 'Juegos', Icon: SportsEsports },
  { name: 'Tv', label: 'Televisión', Icon: Tv },
  { name: 'Headphones', label: 'Audio', Icon: Headphones },
  { name: 'Camera', label: 'Fotografía', Icon: Camera },
  { name: 'Palette', label: 'Arte', Icon: Palette },
  { name: 'Park', label: 'Naturaleza', Icon: Park },
  { name: 'LocalFlorist', label: 'Flores / Regalos', Icon: LocalFlorist },
  { name: 'CardGiftcard', label: 'Regalo', Icon: CardGiftcard },
  { name: 'Celebration', label: 'Celebración', Icon: Celebration },
  { name: 'VolunteerActivism', label: 'Donaciones', Icon: VolunteerActivism },
  { name: 'CleaningServices', label: 'Limpieza', Icon: CleaningServices },
  { name: 'Build', label: 'Mantenimiento', Icon: Build },
  { name: 'Construction', label: 'Obra / Herramientas', Icon: Construction },
  { name: 'Computer', label: 'Computadora', Icon: Computer },
  { name: 'Laptop', label: 'Tecnología', Icon: Laptop },
  { name: 'Smartphone', label: 'Celular', Icon: Smartphone },
  { name: 'Star', label: 'Favorito', Icon: Star },
  { name: 'Flag', label: 'Meta', Icon: Flag },
  { name: 'Lightbulb', label: 'Ideas', Icon: Lightbulb },
  { name: 'AutoAwesome', label: 'Otros', Icon: AutoAwesome },
  { name: 'Category', label: 'Categoría', Icon: Category },
  { name: 'MoreHoriz', label: 'Sin ícono', Icon: MoreHoriz },
  { name: 'CheckCircle', label: 'Completado', Icon: CheckCircle },
  { name: 'Summarize', label: 'Resumen', Icon: Summarize },
  { name: 'BarChart', label: 'Estadísticas', Icon: BarChart },
  { name: 'PieChart', label: 'Distribución', Icon: PieChart },
  { name: 'ArrowUpward', label: 'Entrada', Icon: ArrowUpward },
  { name: 'ArrowDownward', label: 'Salida', Icon: ArrowDownward },
  { name: 'CalendarMonth', label: 'Calendario', Icon: CalendarMonth },
]

export const colorPalette: readonly ColorOption[] = [
  { hex: '#14505C', label: 'Azul petróleo' },
  { hex: '#E67E22', label: 'Naranja' },
  { hex: '#1B7A4B', label: 'Verde' },
  { hex: '#AD3545', label: 'Rojo' },
  { hex: '#2980B9', label: 'Azul' },
  { hex: '#8E44AD', label: 'Morado' },
  { hex: '#D35400', label: 'Terracota' },
  { hex: '#2C3E50', label: 'Gris azulado' },
  { hex: '#C0392B', label: 'Coral' },
  { hex: '#16A085', label: 'Turquesa' },
  { hex: '#D4AC0D', label: 'Mostaza' },
  { hex: '#5D6D7E', label: 'Gris' },
]

const byName = new Map(iconCatalog.map((option) => [option.name, option]))

export const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/
export const MATERIAL_ICON_NAME = /^[A-Z][A-Za-z0-9]{0,63}$/

export const isHexColor = (value: string) => HEX_COLOR.test(value.trim())

export function iconComponent(name?: string | null): ComponentType<SvgIconProps> {
  return byName.get(name ?? '')?.Icon ?? Payments
}

export function effectiveAppearance(
  item: { icon?: string | null; color?: string | null },
  parent?: { icon: string; color: string } | null,
): { icon: string; color: string } {
  return {
    icon: item.icon || parent?.icon || DEFAULT_ICON,
    color: item.color || parent?.color || DEFAULT_COLOR,
  }
}
