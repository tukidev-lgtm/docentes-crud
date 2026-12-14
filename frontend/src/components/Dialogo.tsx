import type { FormEvent, ReactNode } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material'

interface Props {
  abierto: boolean
  titulo: string
  error?: string | null
  ocupado?: boolean
  alCerrar: () => void
  alGuardar: () => void
  children: ReactNode
}

export default function Dialogo({ abierto, titulo, error, ocupado, alCerrar, alGuardar, children }: Props) {
  function enviar(e: FormEvent) {
    e.preventDefault()
    alGuardar()
  }

  return (
    <Dialog open={abierto} onClose={alCerrar} fullWidth maxWidth="sm">
      <form onSubmit={enviar} noValidate>
        <DialogTitle>{titulo}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            {children}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={alCerrar}>Cancelar</Button>
          <Button type="submit" variant="contained" loading={ocupado}>Guardar</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
