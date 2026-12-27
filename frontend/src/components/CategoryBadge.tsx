import { Box } from '@mui/material'
import { iconComponent } from './iconCatalog'

interface Props {
  icon?: string | null
  color?: string | null
  size?: number
}

/** Círculo de color con el ícono de Material correspondiente. */
export function CategoryBadge({ icon, color, size = 32 }: Props) {
  const Icon = iconComponent(icon)
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: size, height: size, borderRadius: '50%', flexShrink: 0,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        bgcolor: color || '#14505C', color: '#fff',
      }}
    >
      <Icon sx={{ fontSize: Math.round(size * 0.6) }} />
    </Box>
  )
}
