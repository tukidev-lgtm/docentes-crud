import { useState, type FormEvent } from 'react'
import {
  Box, Button, Checkbox, Chip, FormControlLabel, List, ListItem, ListItemText, Paper, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography,
} from '@mui/material'
import { actualizarUsuario, crearRol, listarRoles, listarUsuarios } from '../apiCalls/recursos'
import type { Usuario } from '../apiCalls/tipos'
import { Cargando, Encabezado, Resultado, errorDe, fecha, useAccion, useCargar, useUsuario } from './ui'

export default function Usuarios() {
  const yo = useUsuario()
  const lista = useCargar(listarUsuarios, [])
  const roles = useCargar(listarRoles, [])
  const [cambios, setCambios] = useState<Record<number, number[]>>({})
  const [nuevoRol, setNuevoRol] = useState({ nombre: '', descripcion: '' })
  const [ejecutar, estado] = useAccion()
  const [ejecutarRol, estadoRol] = useAccion()

  const idsDeRoles = (u: Usuario): number[] =>
    cambios[u.id_usuario] ?? (roles.datos ?? []).filter((r) => u.roles.includes(r.nombre)).map((r) => r.id_rol)

  function alternarRol(u: Usuario, idRol: number) {
    const actuales = idsDeRoles(u)
    setCambios({ ...cambios, [u.id_usuario]: actuales.includes(idRol) ? actuales.filter((r) => r !== idRol) : [...actuales, idRol] })
  }

  async function guardar(u: Usuario, extra: { activo?: boolean } = {}, mensaje = `Cambios de ${u.nombre} guardados`) {
    const cuerpo: { activo?: boolean; roles?: number[] } = { ...extra }
    if (cambios[u.id_usuario]) cuerpo.roles = cambios[u.id_usuario]
    const r = await ejecutar(() => actualizarUsuario(u.id_usuario, cuerpo), mensaje)
    if (r.ok) {
      const resto = { ...cambios }
      delete resto[u.id_usuario]
      setCambios(resto)
      void lista.recargar()
    }
  }

  async function agregarRol(e: FormEvent) {
    e.preventDefault()
    const r = await ejecutarRol(() => crearRol({ nombre: nuevoRol.nombre, descripcion: nuevoRol.descripcion || null }), `Rol ${nuevoRol.nombre} creado`)
    if (r.ok) {
      setNuevoRol({ nombre: '', descripcion: '' })
      void roles.recargar()
    }
  }

  const pendientes = (lista.datos ?? []).filter((u) => !u.activo).length

  return (
    <section>
      <Encabezado
        titulo="Usuarios"
        descripcion={
          <>
            Las cuentas nuevas quedan inactivas hasta que un administrador las habilita.
            {pendientes > 0 && <strong> {pendientes} pendiente(s) de aprobación.</strong>}
          </>
        }
      />
      <Resultado estado={estado} />

      <Cargando estado={lista} vacio="No hay cuentas registradas.">
        <TableContainer component={Paper} sx={{ mb: 4 }}>
          <Table size="small">
            <TableHead>
              <TableRow><TableCell>Usuario</TableCell><TableCell>Alta</TableCell><TableCell>Roles</TableCell><TableCell>Estado</TableCell><TableCell /></TableRow>
            </TableHead>
            <TableBody>
              {(lista.datos ?? []).map((u) => {
                const modificado = Boolean(cambios[u.id_usuario])
                const sinRoles = idsDeRoles(u).length === 0
                return (
                  <TableRow key={u.id_usuario} hover sx={u.activo ? undefined : { backgroundColor: '#fffaf0' }}>
                    <TableCell>
                      <Typography variant="body2" component="div" sx={{ fontWeight: 600 }}>
                        {u.nombre}
                        {u.id_usuario === yo.id_usuario && <Chip label="usted" size="small" sx={{ ml: 1 }} />}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">{u.correo}</Typography>
                    </TableCell>
                    <TableCell>{fecha(u.creado_en)}</TableCell>
                    <TableCell>
                      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', columnGap: 1 }}>
                        {(roles.datos ?? []).map((r) => (
                          <Tooltip key={r.id_rol} title={r.descripcion ?? ''}>
                            <FormControlLabel
                              label={r.nombre}
                              control={<Checkbox size="small" checked={idsDeRoles(u).includes(r.id_rol)} onChange={() => alternarRol(u, r.id_rol)} />}
                            />
                          </Tooltip>
                        ))}
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={u.activo ? 'Activo' : 'Pendiente'} color={u.activo ? 'success' : 'warning'} />
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {modificado && (
                        <Button size="small" variant="outlined" disabled={estado.ocupado} onClick={() => guardar(u)} sx={{ mr: 1 }}>Guardar roles</Button>
                      )}
                      {u.activo ? (
                        <Button size="small" color="error" disabled={estado.ocupado} onClick={() => guardar(u, { activo: false }, `${u.nombre} desactivado`)}>
                          Desactivar
                        </Button>
                      ) : (
                        <Tooltip title={sinRoles ? 'Marque al menos un rol' : ''}>
                          <span>
                            <Button size="small" variant="contained" disabled={estado.ocupado || sinRoles}
                              onClick={() => guardar(u, { activo: true }, `${u.nombre} habilitado`)}>
                              Habilitar
                            </Button>
                          </span>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Cargando>

      <Typography variant="h3" component="h3" gutterBottom>Roles</Typography>
      <Cargando estado={roles}>
        <List dense>
          {(roles.datos ?? []).map((r) => (
            <ListItem key={r.id_rol} disableGutters>
              <ListItemText primary={r.nombre} secondary={r.descripcion ?? 'Sin descripción'} />
            </ListItem>
          ))}
        </List>
      </Cargando>
      <Resultado estado={estadoRol} />
      <Paper component="form" onSubmit={agregarRol} noValidate sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'flex-start' } }}>
          <TextField label="Nuevo rol" value={nuevoRol.nombre} slotProps={{ htmlInput: { maxLength: 50 } }}
            onChange={(e) => setNuevoRol({ ...nuevoRol, nombre: e.target.value })} {...errorDe(estadoRol.errores, 'nombre')} />
          <TextField label="Descripción" value={nuevoRol.descripcion} sx={{ flexGrow: 1 }} slotProps={{ htmlInput: { maxLength: 255 } }}
            onChange={(e) => setNuevoRol({ ...nuevoRol, descripcion: e.target.value })} {...errorDe(estadoRol.errores, 'descripcion')} />
          <Box><Button type="submit" variant="outlined" loading={estadoRol.ocupado}>Crear rol</Button></Box>
        </Stack>
      </Paper>
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
        Los permisos de cada rol se definen en la aplicación: admin y secretaría gestionan; solo admin aprueba usuarios.
      </Typography>
    </section>
  )
}
