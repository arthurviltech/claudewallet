import { Alert, Skeleton, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { PeriodFilter } from '../components/PeriodFilter'
import { SummaryCards } from '../components/SummaryCards'
import { useDashboardSummary } from '../hooks/useData'
import type { Period } from '../types'

export function DashboardPage() {
  const now = new Date()
  const [period, setPeriod] = useState<Period>({ year: now.getFullYear(), month: now.getMonth() + 1 })
  const { data, error } = useDashboardSummary(period)
  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 2, justifyContent: 'space-between' }}>
        <Typography variant="h4" component="h1">Dashboard</Typography>
        <PeriodFilter value={period} onChange={setPeriod} />
      </Stack>
      {error && <Alert severity="error">{error.message}</Alert>}
      {data ? <SummaryCards summary={data} /> : !error && <Skeleton variant="rounded" height={260} />}
    </Stack>
  )
}
