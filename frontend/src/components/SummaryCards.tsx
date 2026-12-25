import { Box, Card, CardContent, Typography } from '@mui/material'
import type { Summary } from '../types'
import { accountTypes, formatMoney } from './format'

export function SummaryCards({ summary }: { summary: Summary }) {
  return (
    <>
      <Card sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Typography>Balance total</Typography>
          <Typography sx={{ fontSize: { xs: 40, md: 64 }, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {formatMoney(summary.totalBalance)}
          </Typography>
        </CardContent>
      </Card>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        {([['Ingresos', summary.totalIncome, 'success.main'], ['Gastos', summary.totalExpense, 'error.main']] as const).map(
          ([label, value, color]) => (
            <Card key={label} variant="outlined">
              <CardContent>
                <Typography color="text.secondary">{label}</Typography>
                <Typography variant="h5" color={color}>{formatMoney(value)}</Typography>
              </CardContent>
            </Card>
          ),
        )}
      </Box>
      <Typography variant="h6" component="h2">Saldo por cuenta</Typography>
      {summary.accounts.length === 0 && <Typography>Crea tu primera cuenta en la sección Cuentas.</Typography>}
      <Card variant="outlined" sx={{ display: summary.accounts.length ? 'block' : 'none' }}>
        {summary.accounts.map((a) => (
          <Box key={a.accountId} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, px: 2, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
            <Box>
              <Typography sx={{ fontWeight: 600 }}>{a.name}</Typography>
              <Typography variant="body2" color="text.secondary">{accountTypes[a.type]}</Typography>
            </Box>
            <Typography sx={{ alignSelf: 'center' }} color={a.balance < 0 ? 'error.main' : 'text.primary'}>{formatMoney(a.balance)}</Typography>
          </Box>
        ))}
      </Card>
    </>
  )
}
