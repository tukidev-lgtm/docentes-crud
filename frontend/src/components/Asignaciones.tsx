import { useState } from 'react'
import { Button, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@mui/material'
import Add from '@mui/icons-material/Add'
import { asignaciones, docentes, grupos, materias } from '../apiCalls/recursos'
import type { Asignacion } from '../apiCalls/tipos'
import Dialogo from './Dialogo'
import { BotonEliminar, Cargando, Encabezado, Resultado, errorDe, mayuscula, useAccion, useCargar } from './ui'

const anioActual = new Date().getFullYear()

interface Formulario {
  id_usuario: string
  id_materia: string
  id_grupo: string
}

export default function Asignaciones() {
  const [anio, setAnio] = useState(String(anioActual))
  const lista = useCargar(() => asignaciones.listar({ anio }), [anio])
  const listaDocentes = useCargar(() => docentes.listar({ activos: 1 }), [])
  const listaMaterias = useCargar(() => materias.listar(), [])
  const listaGrupos = useCargar(() => grupos.listar({ anio }), [anio])
  const [form, setForm] = useState<Formulario | null>(null)
  const [ejecutar, estado] = useAccion()
  const [guardarForm, estadoForm] = useAccion()

  async function crear() {
    if (!form) return
    const cuerpo = { id_usuario: Number(form.id_usuario) || null, id_materia: Number(form.id_materia) || null, id_grupo: Number(form.id_grupo) || null }
    const r = await guardarForm(() => asignaciones.crear(cuerpo))
    if (r.ok) {
      setForm(null)
      estado.limpiar()
      void lista.recargar()
    }
  }

  async function cambiarDocente(a: Asignacion, idUsuario: number) {
    const r = await ejecutar(
      () => asignaciones.actualizar(a.id_asignacion, { id_usuario: idUsuario, id_materia: a.id_materia, id_grupo: a.id_grupo }),
      `${a.materia} de ${a.grupo}: docente actualizado`,
    )
    if (r.ok) void lista.recargar()
  }

  async function eliminar(a: Asignacion) {
    const r = await ejecutar(() => asignaciones.eliminar(a.id_asignacion), 'Asignación eliminada')
    if (r.ok) void lista.recargar()
  }

  const opcionesDocentes = (a: Asignacion) => {
    const activos = listaDocentes.datos ?? []
    return activos.some((d) => d.id_usuario === a.id_usuario)
      ? activos
      : [{ id_usuario: a.id_usuario, nombre: `${a.docente} (de baja)` }, ...activos]
  }

  return (
    <section>
      <Encabezado
        titulo="Asignaciones"
        descripcion="Qué docente dicta cada materia en cada grupo. Determinan los grupos afectados por una inasistencia."
        accion={<Button variant="contained" startIcon={<Add />} onClick={() => { estadoForm.limpiar(); setForm({ id_usuario: '', id_materia: '', id_grupo: '' }) }}>Asignar</Button>}
      />
      <Resultado estado={estado} />

      <TextField label="Año lectivo" type="number" value={anio} onChange={(e) => setAnio(e.target.value)} sx={{ mb: 2, width: 160 }} />

      <Cargando estado={lista} vacio="No hay asignaciones para ese año.">
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow><TableCell>Grupo</TableCell><TableCell>Turno</TableCell><TableCell>Materia</TableCell><TableCell>Docente</TableCell><TableCell /></TableRow>
            </TableHead>
            <TableBody>
              {(lista.datos ?? []).map((a) => (
                <TableRow key={a.id_asignacion} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{a.grupo}</TableCell>
                  <TableCell>{mayuscula(a.turno)}</TableCell>
                  <TableCell>{a.materia}</TableCell>
                  <TableCell>
                    <TextField select value={a.id_usuario} disabled={estado.ocupado} sx={{ minWidth: 240 }}
                      slotProps={{ htmlInput: { 'aria-label': `Docente de ${a.materia} en ${a.grupo}` } }}
                      onChange={(e) => cambiarDocente(a, Number(e.target.value))}>
                      {opcionesDocentes(a).map((d) => <MenuItem key={d.id_usuario} value={d.id_usuario}>{d.nombre}</MenuItem>)}
                    </TextField>
                  </TableCell>
                  <TableCell align="right">
                    <BotonEliminar etiqueta={`asignación de ${a.materia} en ${a.grupo}`} onConfirmar={() => eliminar(a)} deshabilitado={estado.ocupado} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Cargando>

      {form && (
        <Dialogo abierto titulo={`Nueva asignación (${anio})`} error={estadoForm.error} ocupado={estadoForm.ocupado}
          alCerrar={() => setForm(null)} alGuardar={crear}>
          <TextField select label="Docente" value={form.id_usuario} required fullWidth
            onChange={(e) => setForm({ ...form, id_usuario: e.target.value })} {...errorDe(estadoForm.errores, 'id_usuario')}>
            {(listaDocentes.datos ?? []).map((d) => <MenuItem key={d.id_usuario} value={String(d.id_usuario)}>{d.nombre}</MenuItem>)}
          </TextField>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField select label="Materia" value={form.id_materia} required fullWidth
              onChange={(e) => setForm({ ...form, id_materia: e.target.value })} {...errorDe(estadoForm.errores, 'id_materia')}>
              {(listaMaterias.datos ?? []).map((m) => <MenuItem key={m.id_materia} value={String(m.id_materia)}>{m.nombre}</MenuItem>)}
            </TextField>
            <TextField select label="Grupo" value={form.id_grupo} required fullWidth
              onChange={(e) => setForm({ ...form, id_grupo: e.target.value })}
              {...errorDe(estadoForm.errores, 'id_grupo', (listaGrupos.datos ?? []).length ? undefined : `No hay grupos en ${anio}`)}>
              {(listaGrupos.datos ?? []).map((g) => <MenuItem key={g.id_grupo} value={String(g.id_grupo)}>{g.nombre} · {g.turno}</MenuItem>)}
            </TextField>
          </Stack>
        </Dialogo>
      )}
    </section>
  )
}
