import { useCallback, useEffect, useMemo, useState } from 'react'
import { AppBar, Box, Button, CircularProgress, Container, Toolbar, Typography } from '@mui/material'
import EventBusy from '@mui/icons-material/EventBusy'
import { usuarioActual, cerrarSesion } from './apiCalls/sesion'
import type { Usuario } from './apiCalls/tipos'
import { SesionContext, ir, type Sesion } from './components/ui'
import Publico from './components/Publico'
import Ingresar from './components/Ingresar'
import Registro from './components/Registro'
import Panel from './components/Panel'

function useRuta(): string[] {
  const leer = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const [ruta, setRuta] = useState(leer)
  useEffect(() => {
    const alCambiar = () => setRuta(leer())
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])
  return ruta
}

export default function App() {
  const ruta = useRuta()
  const [usuario, setUsuario] = useState<Usuario | null | undefined>(undefined)
  const [aviso, setAviso] = useState<string | null>(null)

  useEffect(() => {
    usuarioActual()
      .then(setUsuario)
      .catch(() => setUsuario(null))
  }, [])

  const sesionVencida = useCallback(() => {
    setUsuario(null)
    setAviso('Su sesión terminó. Vuelva a iniciar sesión.')
  }, [])

  const salir = useCallback(async () => {
    await cerrarSesion().catch(() => {})
    setUsuario(null)
    ir('')
  }, [])

  const alIngresar = useCallback((u: Usuario) => {
    setAviso(null)
    setUsuario(u)
  }, [])

  const contexto = useMemo<Sesion>(() => ({ usuario, sesionVencida }), [usuario, sesionVencida])

  const [pagina, sub] = ruta
  let contenido
  if (pagina === 'panel') {
    if (usuario === undefined) contenido = <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
    else if (usuario === null) contenido = <Ingresar aviso={aviso} alIngresar={alIngresar} />
    else contenido = <Panel seccion={sub} alSalir={salir} />
  } else if (pagina === 'ingresar') {
    contenido = usuario ? (
      <RedirigirPanel />
    ) : (
      <Ingresar aviso={aviso} alIngresar={(u) => { alIngresar(u); ir('panel') }} />
    )
  } else if (pagina === 'registro') {
    contenido = <Registro />
  } else {
    contenido = <Publico />
  }

  return (
    <SesionContext.Provider value={contexto}>
      <AppBar position="static" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Toolbar sx={{ gap: 1, flexWrap: 'wrap' }}>
          <EventBusy color="primary" />
          <Typography component="a" href="#/" variant="h6" sx={{ flexGrow: 1, color: 'text.primary', textDecoration: 'none', fontWeight: 650, fontSize: '1.05rem' }}>
            Inasistencias docentes
          </Typography>
          <Button href="#/" variant={!pagina ? 'contained' : 'text'} color="primary">Consulta pública</Button>
          {usuario ? (
            <Button href="#/panel" variant={pagina === 'panel' ? 'contained' : 'text'}>Gestión</Button>
          ) : (
            <Button href="#/ingresar" variant={pagina === 'ingresar' ? 'contained' : 'text'}>Ingresar</Button>
          )}
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="lg" sx={{ py: 3 }}>
        {contenido}
      </Container>
    </SesionContext.Provider>
  )
}

function RedirigirPanel() {
  useEffect(() => ir('panel'), [])
  return null
}
