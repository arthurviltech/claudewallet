import { Alert, Snackbar } from '@mui/material'
import { createContext, useContext, useState, type ReactNode } from 'react'

type Notice = { text: string; severity: 'success' | 'error' }
const Context = createContext<(text: string, severity?: Notice['severity']) => void>(() => {})
export const useNotify = () => useContext(Context)

export function NotifyProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null)
  return (
    <Context.Provider value={(text, severity = 'success') => setNotice({ text, severity })}>
      {children}
      <Snackbar open={!!notice} autoHideDuration={5000} onClose={() => setNotice(null)}>
        {notice ? <Alert variant="filled" severity={notice.severity} onClose={() => setNotice(null)}>{notice.text}</Alert> : undefined}
      </Snackbar>
    </Context.Provider>
  )
}
