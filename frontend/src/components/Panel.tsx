import { useEffect, type ComponentType } from 'react'
import type { NombreRol } from '../apiCalls/tipos'
import { Alert, Box, Button, Stack, Tab, Tabs, Typography } from '@mui/material'
import Logout from '@mui/icons-material/Logout'
import { ir, useUsuario } from './ui'
import Inasistencias from './Inasistencias'
import Docentes from './Docentes'
import Asignaciones from './Asignaciones'
import Materias from './Materias'
import Grupos from './Grupos'
import Usuarios from './Usuarios'

interface Seccion {
  id: string
  titulo: string
  roles: NombreRol[]
  Componente: ComponentType
}

const PERSONAL: NombreRol[] = ['admin', 'secretaria']

const SECCIONES: Seccion[] = [
  { id: 'inasistencias', titulo: 'Inasistencias', roles: PERSONAL, Componente: Inasistencias },
  { id: 'docentes', titulo: 'Docentes', roles: PERSONAL, Componente: Docentes },
  { id: 'asignaciones', titulo: 'Asignaciones', roles: PERSONAL, Componente: Asignaciones },
  { id: 'materias', titulo: 'Materias', roles: PERSONAL, Componente: Materias },
  { id: 'grupos', titulo: 'Grupos', roles: PERSONAL, Componente: Grupos },
  { id: 'usuarios', titulo: 'Usuarios', roles: ['admin'], Componente: Usuarios },
]

interface Props {
  seccion: string | undefined
  alSalir: () => void
}

export default function Panel({ seccion, alSalir }: Props) {
  const usuario = useUsuario()
  const disponibles = SECCIONES.filter((s) => s.roles.some((r) => usuario.roles.includes(r)))
  const actual = disponibles.find((s) => s.id === seccion) ?? disponibles[0]

  useEffect(() => {
    if (actual && seccion !== actual.id) ir(`panel/${actual.id}`)
  }, [actual, seccion])

  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography>
          <strong>{usuario.nombre}</strong>
          <Typography component="span" color="text.secondary"> · {usuario.roles.join(', ') || 'sin rol'}</Typography>
        </Typography>
        <Button size="small" startIcon={<Logout />} onClick={alSalir}>Cerrar sesión</Button>
      </Stack>

      {!actual ? (
        <Alert severity="info">
          Su cuenta está habilitada pero no tiene un rol con permisos de gestión. Pida a un administrador que le asigne uno.
        </Alert>
      ) : (
        <>
          <Tabs
            value={actual.id}
            onChange={(_, id: string) => ir(`panel/${id}`)}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="Secciones"
            sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
          >
            {disponibles.map((s) => <Tab key={s.id} value={s.id} label={s.titulo} />)}
          </Tabs>
          <actual.Componente key={actual.id} />
        </>
      )}
    </Box>
  )
}
