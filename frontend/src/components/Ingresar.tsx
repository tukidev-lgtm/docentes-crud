import { useState, type FormEvent } from 'react'
import { Alert, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material'
import { iniciarSesion } from '../apiCalls/sesion'
import type { Usuario } from '../apiCalls/tipos'
import { errorDe, useAccion } from './ui'

interface Props {
  alIngresar: (usuario: Usuario) => void
  aviso: string | null
}

export default function Ingresar({ alIngresar, aviso }: Props) {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [ejecutar, estado] = useAccion()

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const r = await ejecutar(() => iniciarSesion(correo, contrasena))
    if (r.ok) alIngresar(r.resultado)
  }

  return (
    <Paper component="form" onSubmit={enviar} noValidate sx={{ maxWidth: 420, mx: 'auto', mt: 4, p: 3 }}>
      <Stack spacing={2}>
        <div>
          <Typography variant="h1" gutterBottom>Iniciar sesión</Typography>
          <Typography color="text.secondary">Acceso para administración y secretaría.</Typography>
        </div>
        {aviso && <Alert severity="info">{aviso}</Alert>}
        {estado.error && <Alert severity="error">{estado.error}</Alert>}
        <TextField label="Correo" type="email" autoComplete="username" value={correo} required autoFocus fullWidth
          onChange={(e) => setCorreo(e.target.value)} {...errorDe(estado.errores, 'correo')} />
        <TextField label="Contraseña" type="password" autoComplete="current-password" value={contrasena} required fullWidth
          onChange={(e) => setContrasena(e.target.value)} {...errorDe(estado.errores, 'contrasena')} />
        <Button type="submit" variant="contained" size="large" loading={estado.ocupado}>Ingresar</Button>
        <Typography variant="body2" align="center">
          ¿No tiene cuenta? <Link href="#/registro">Solicitar acceso</Link>
        </Typography>
      </Stack>
    </Paper>
  )
}
