import { useState } from 'react'
import {
  Button, Chip, FormControlLabel, Paper, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography,
} from '@mui/material'
import Add from '@mui/icons-material/Add'
import { docentes } from '../apiCalls/recursos'
import type { DatosDocente, Usuario } from '../apiCalls/tipos'
import Dialogo from './Dialogo'
import { BotonEditar, BotonEliminar, Cargando, Encabezado, Resultado, errorDe, useAccion, useCargar } from './ui'

interface Formulario {
  id_usuario?: number
  nombre: string
  correo: string
  activo: boolean
}

export default function Docentes() {
  const lista = useCargar(() => docentes.listar(), [])
  const [form, setForm] = useState<Formulario | null>(null)
  const [verBajas, setVerBajas] = useState(false)
  const [ejecutar, estado] = useAccion()
  const [guardarForm, estadoForm] = useAccion()

  async function guardar() {
    if (!form) return
    const cuerpo: DatosDocente = { nombre: form.nombre, correo: form.correo || null, activo: form.activo }
    const id = form.id_usuario
    const r = await guardarForm(() => (id ? docentes.actualizar(id, cuerpo) : docentes.crear(cuerpo)))
    if (r.ok) {
      setForm(null)
      estado.limpiar()
      void lista.recargar()
    }
  }

  async function alternarActivo(d: Usuario) {
    const cuerpo: DatosDocente = { nombre: d.nombre, correo: d.correo, activo: !d.activo }
    const r = await ejecutar(() => docentes.actualizar(d.id_usuario, cuerpo), d.activo ? `${d.nombre} dado de baja` : `${d.nombre} reincorporado`)
    if (r.ok) void lista.recargar()
  }

  async function eliminar(d: Usuario) {
    const r = await ejecutar(() => docentes.eliminar(d.id_usuario), (res) => res.mensaje)
    if (r.ok) void lista.recargar()
  }

  const todos = lista.datos ?? []
  const visibles = todos.filter((d) => verBajas || d.activo)
  const bajas = todos.length - todos.filter((d) => d.activo).length

  return (
    <section>
      <Encabezado
        titulo="Docentes"
        descripcion="Si un docente tiene asignaciones o inasistencias, al eliminarlo se lo da de baja para conservar el historial."
        accion={
          <Button variant="contained" startIcon={<Add />} onClick={() => { estadoForm.limpiar(); setForm({ nombre: '', correo: '', activo: true }) }}>
            Agregar docente
          </Button>
        }
      />
      <Resultado estado={estado} />

      {bajas > 0 && (
        <FormControlLabel sx={{ mb: 1 }} control={<Switch checked={verBajas} onChange={(e) => setVerBajas(e.target.checked)} />}
          label={`Mostrar docentes dados de baja (${bajas})`} />
      )}

      <Cargando estado={{ ...lista, datos: lista.datos && visibles }} vacio="No hay docentes cargados.">
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow><TableCell>Nombre</TableCell><TableCell>Correo</TableCell><TableCell>Estado</TableCell><TableCell /></TableRow>
            </TableHead>
            <TableBody>
              {visibles.map((d) => (
                <TableRow key={d.id_usuario} hover sx={d.activo ? undefined : { '& td': { color: 'text.secondary' } }}>
                  <TableCell>
                    {d.nombre}
                    {d.tiene_cuenta && <Chip label="con cuenta" size="small" sx={{ ml: 1 }} />}
                  </TableCell>
                  <TableCell>{d.correo ?? <Typography component="span" color="text.disabled">—</Typography>}</TableCell>
                  <TableCell>
                    <Chip size="small" label={d.activo ? 'En actividad' : 'De baja'} color={d.activo ? 'success' : 'default'} variant="outlined" />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    {d.tiene_cuenta ? (
                      <Tooltip title="Un administrador lo gestiona desde Usuarios"><Typography variant="caption" color="text.secondary">Gestionado en Usuarios</Typography></Tooltip>
                    ) : (
                      <>
                        <Button size="small" disabled={estado.ocupado} onClick={() => alternarActivo(d)}>
                          {d.activo ? 'Dar de baja' : 'Reincorporar'}
                        </Button>
                        <BotonEditar etiqueta={d.nombre} onClick={() => { estadoForm.limpiar(); setForm({ id_usuario: d.id_usuario, nombre: d.nombre, correo: d.correo ?? '', activo: d.activo }) }} />
                        <BotonEliminar etiqueta={d.nombre} onConfirmar={() => eliminar(d)} deshabilitado={estado.ocupado} />
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Cargando>

      {form && (
        <Dialogo abierto titulo={form.id_usuario ? 'Editar docente' : 'Nuevo docente'} error={estadoForm.error} ocupado={estadoForm.ocupado}
          alCerrar={() => setForm(null)} alGuardar={guardar}>
          <TextField label="Nombre completo" value={form.nombre} required fullWidth autoFocus
            slotProps={{ htmlInput: { maxLength: 120 } }}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })} {...errorDe(estadoForm.errores, 'nombre')} />
          <TextField label="Correo" type="email" value={form.correo} fullWidth
            slotProps={{ htmlInput: { maxLength: 254 } }}
            onChange={(e) => setForm({ ...form, correo: e.target.value })} {...errorDe(estadoForm.errores, 'correo', 'Opcional')} />
        </Dialogo>
      )}
    </section>
  )
}
