import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Alert, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material'
import { registrarse } from '../apiCalls/sesion'
import { errorDe, useAccion } from './ui'

interface Formulario {
  nombre: string
  correo: string
  contrasena: string
  repetir: string
}

export default function Registro() {
  const [datos, setDatos] = useState<Formulario>({ nombre: '', correo: '', contrasena: '', repetir: '' })
  const [ejecutar, estado] = useAccion()
  const [listo, setListo] = useState(false)
  const [errorRepetir, setErrorRepetir] = useState<string | null>(null)

  const cambiar = (campo: keyof Formulario) => (e: ChangeEvent<HTMLInputElement>) =>
    setDatos({ ...datos, [campo]: e.target.value })

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (datos.contrasena !== datos.repetir) {
      setErrorRepetir('Las contraseñas no coinciden')
      return
    }
    setErrorRepetir(null)
    const { nombre, correo, contrasena } = datos
    const r = await ejecutar(() => registrarse({ nombre, correo, contrasena }))
    if (r.ok) setListo(true)
  }

  const contenedor = { maxWidth: 420, mx: 'auto', mt: 4, p: 3 } as const

  if (listo) {
    return (
      <Paper sx={contenedor}>
        <Stack spacing={2}>
          <Typography variant="h1">Solicitud enviada</Typography>
          <Alert severity="success">
            Su cuenta fue creada. Un administrador debe habilitarla y asignarle un rol antes de que pueda iniciar sesión.
          </Alert>
          <Button href="#/ingresar" variant="outlined">Ir a iniciar sesión</Button>
        </Stack>
      </Paper>
    )
  }

  return (
    <Paper component="form" onSubmit={enviar} noValidate sx={contenedor}>
      <Stack spacing={2}>
        <div>
          <Typography variant="h1" gutterBottom>Solicitar acceso</Typography>
          <Typography color="text.secondary">Para personal administrativo. Los docentes no necesitan cuenta.</Typography>
        </div>
        {estado.error && <Alert severity="error">{estado.error}</Alert>}
        <TextField label="Nombre completo" value={datos.nombre} onChange={cambiar('nombre')} autoComplete="name" required autoFocus fullWidth
          slotProps={{ htmlInput: { maxLength: 120 } }} {...errorDe(estado.errores, 'nombre')} />
        <TextField label="Correo" type="email" value={datos.correo} onChange={cambiar('correo')} autoComplete="email" required fullWidth
          slotProps={{ htmlInput: { maxLength: 254 } }} {...errorDe(estado.errores, 'correo')} />
        <TextField label="Contraseña" type="password" value={datos.contrasena} onChange={cambiar('contrasena')} autoComplete="new-password" required fullWidth
          {...errorDe(estado.errores, 'contrasena', 'Mínimo 8 caracteres')} />
        <TextField label="Repetir contraseña" type="password" value={datos.repetir} onChange={cambiar('repetir')} autoComplete="new-password" required fullWidth
          error={Boolean(errorRepetir)} helperText={errorRepetir} />
        <Button type="submit" variant="contained" size="large" loading={estado.ocupado}>Crear cuenta</Button>
        <Typography variant="body2" align="center">
          ¿Ya tiene cuenta? <Link href="#/ingresar">Iniciar sesión</Link>
        </Typography>
      </Stack>
    </Paper>
  )
}
