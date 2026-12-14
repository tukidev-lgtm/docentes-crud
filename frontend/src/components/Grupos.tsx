import { useState } from 'react'
import { Button, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@mui/material'
import Add from '@mui/icons-material/Add'
import { grupos } from '../apiCalls/recursos'
import type { Grupo, Turno } from '../apiCalls/tipos'
import Dialogo from './Dialogo'
import { BotonEditar, BotonEliminar, Cargando, Encabezado, Resultado, TURNOS, errorDe, mayuscula, useAccion, useCargar } from './ui'

const anioActual = new Date().getFullYear()

interface Formulario {
  id_grupo?: number
  nombre: string
  anio_lectivo: string
  turno: Turno
}

export default function Grupos() {
  const [anio, setAnio] = useState(String(anioActual))
  const lista = useCargar(() => grupos.listar({ anio }), [anio])
  const [form, setForm] = useState<Formulario | null>(null)
  const [ejecutar, estado] = useAccion()
  const [guardarForm, estadoForm] = useAccion()

  async function guardar() {
    if (!form) return
    const cuerpo = { nombre: form.nombre, anio_lectivo: Number(form.anio_lectivo), turno: form.turno }
    const id = form.id_grupo
    const r = await guardarForm(() => (id ? grupos.actualizar(id, cuerpo) : grupos.crear(cuerpo)))
    if (r.ok) {
      setForm(null)
      estado.limpiar()
      void lista.recargar()
    }
  }

  async function eliminar(g: Grupo) {
    const r = await ejecutar(() => grupos.eliminar(g.id_grupo), `Grupo ${g.nombre} eliminado`)
    if (r.ok) void lista.recargar()
  }

  const abrir = (f: Formulario) => { estadoForm.limpiar(); setForm(f) }

  return (
    <section>
      <Encabezado titulo="Grupos" accion={
        <Button variant="contained" startIcon={<Add />} onClick={() => abrir({ nombre: '', anio_lectivo: anio || String(anioActual), turno: 'matutino' })}>Agregar grupo</Button>
      } />
      <Resultado estado={estado} />

      <TextField label="Año lectivo" type="number" value={anio} onChange={(e) => setAnio(e.target.value)} sx={{ mb: 2, width: 160 }} />

      <Cargando estado={lista} vacio="No hay grupos para ese año.">
        <TableContainer component={Paper} sx={{ maxWidth: 640 }}>
          <Table size="small">
            <TableHead><TableRow><TableCell>Grupo</TableCell><TableCell>Año</TableCell><TableCell>Turno</TableCell><TableCell /></TableRow></TableHead>
            <TableBody>
              {(lista.datos ?? []).map((g) => (
                <TableRow key={g.id_grupo} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{g.nombre}</TableCell>
                  <TableCell>{g.anio_lectivo}</TableCell>
                  <TableCell>{mayuscula(g.turno)}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <BotonEditar etiqueta={`grupo ${g.nombre}`} onClick={() => abrir({ ...g, anio_lectivo: String(g.anio_lectivo) })} />
                    <BotonEliminar etiqueta={`grupo ${g.nombre}`} onConfirmar={() => eliminar(g)} deshabilitado={estado.ocupado} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Cargando>

      {form && (
        <Dialogo abierto titulo={form.id_grupo ? 'Editar grupo' : 'Nuevo grupo'} error={estadoForm.error} ocupado={estadoForm.ocupado}
          alCerrar={() => setForm(null)} alGuardar={guardar}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField label="Nombre" placeholder="3B" value={form.nombre} required fullWidth autoFocus slotProps={{ htmlInput: { maxLength: 20 } }}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })} {...errorDe(estadoForm.errores, 'nombre')} />
            <TextField label="Año lectivo" type="number" value={form.anio_lectivo} required fullWidth
              onChange={(e) => setForm({ ...form, anio_lectivo: e.target.value })} {...errorDe(estadoForm.errores, 'anio_lectivo')} />
          </Stack>
          <TextField select label="Turno" value={form.turno} fullWidth
            onChange={(e) => setForm({ ...form, turno: e.target.value as Turno })} {...errorDe(estadoForm.errores, 'turno')}>
            {TURNOS.map((t) => <MenuItem key={t} value={t}>{mayuscula(t)}</MenuItem>)}
          </TextField>
        </Dialogo>
      )}
    </section>
  )
}
