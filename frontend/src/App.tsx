import DownloadIcon from '@mui/icons-material/Download'
import SubcategoryIcon from '@mui/icons-material/AccountTreeOutlined'
import BankIcon from '@mui/icons-material/AccountBalanceOutlined'
import CategoryIcon from '@mui/icons-material/CategoryOutlined'
import DashboardIcon from '@mui/icons-material/DashboardOutlined'
import MenuIcon from '@mui/icons-material/Menu'
import SwapIcon from '@mui/icons-material/SwapVert'
import { AppBar, Box, Button, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material'
import { useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { downloadExportZip } from './api/export'
import { useNotify } from './components/Notify'
import { AccountsPage } from './pages/AccountsPage'
import { CategoriesPage } from './pages/CategoriesPage'
import { DashboardPage } from './pages/DashboardPage'
import { SubcategoriesPage } from './pages/SubcategoriesPage'
import { TransactionsPage } from './pages/TransactionsPage'

const width = 220
const links = [
  { to: '/', label: 'Dashboard', icon: <DashboardIcon /> },
  { to: '/transacciones', label: 'Transacciones', icon: <SwapIcon /> },
  { to: '/cuentas', label: 'Cuentas', icon: <BankIcon /> },
  { to: '/categorias', label: 'Categorías', icon: <CategoryIcon /> },
  { to: '/subcategorias', label: 'Subcategorías', icon: <SubcategoryIcon /> },
]

export function App() {
  const [open, setOpen] = useState(false)
  const [exporting, setExporting] = useState(false)
  const notify = useNotify()
  const { pathname } = useLocation()
  const menu = (
    <>
      <Toolbar />
      <List component="nav">
        {links.map((l) => (
          <ListItemButton key={l.to} component={NavLink} to={l.to} selected={pathname === l.to} onClick={() => setOpen(false)}>
            <ListItemIcon>{l.icon}</ListItemIcon>
            <ListItemText primary={l.label} />
          </ListItemButton>
        ))}
      </List>
    </>
  )
  const exportZip = async () => {
    setExporting(true)
    try {
      await downloadExportZip()
      notify('Archivo ZIP descargado')
    } catch (e) {
      notify((e as Error).message, 'error')
    } finally {
      setExporting(false)
    }
  }

  return (
    <>
      <AppBar position="fixed" elevation={0} sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton color="inherit" aria-label="Abrir menú" sx={{ display: { md: 'none' }, mr: 1 }} onClick={() => setOpen(!open)}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>claudewallet</Typography>
          <Button color="inherit" startIcon={<DownloadIcon />} loading={exporting} onClick={exportZip}>
            Exportar datos (ZIP)
          </Button>
        </Toolbar>
      </AppBar>
      <Drawer variant="temporary" open={open} onClose={() => setOpen(false)}
        sx={{ display: { md: 'none' }, '& .MuiDrawer-paper': { width } }}>{menu}</Drawer>
      <Drawer variant="permanent" sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { width } }}>{menu}</Drawer>
      <Box component="main" sx={{ ml: { md: `${width}px` }, p: { xs: 2, md: 4 } }}>
        <Toolbar />
        <Box sx={{ maxWidth: 1100 }}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/transacciones" element={<TransactionsPage />} />
            <Route path="/cuentas" element={<AccountsPage />} />
            <Route path="/categorias" element={<CategoriesPage />} />
            <Route path="/subcategorias" element={<SubcategoriesPage />} />
            <Route path="*" element={<DashboardPage />} />
          </Routes>
        </Box>
      </Box>
    </>
  )
}
