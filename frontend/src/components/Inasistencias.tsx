import { useState } from 'react'
import {
  Alert, Button, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material'
import Add from '@mui/icons-material/Add'
import { docentes, inasistencias, listarMotivos } from '../apiCalls/recursos'
import type { DatosInasistencia, EstadoInasistencia, Inasistencia } from '../apiCalls/tipos'
import Dialogo from './Dialogo'
import {
  BotonEditar, BotonEliminar, COLOR_ESTADO, Cargando, ESTADOS, Encabezado, Resultado,
  dias, errorDe, fecha, hoy, mayuscula, propsFecha, rango, useAccion, useCargar,
} from './ui'

interface Formulario {
  id_inasistencia?: number
  id_usuario: string
  id_motivo: string
  fecha_inicio: string
  fecha_fin: string
  estado: EstadoInasistencia
  observacion: string
}

interface Filtros {
  desde: string
  hasta: string
  id_usuario: string
  estado: EstadoInasistencia | ''
}

const aCuerpo = (f: Formulario | Inasistencia): DatosInasistencia => ({
  id_usuario: Number(f.id_usuario) || null,
  id_motivo: Number(f.id_motivo) || null,
  fecha_inicio: f.fecha_inicio,
  fecha_fin: f.fecha_fin,
  estado: f.estado,
  observacion: f.observacion || null,
})

export default function Inasistencias() {
  const [filtros, setFiltros] = useState<Filtros>({ desde: '', hasta: '', id_usuario: '', estado: '' })
  const lista = useCargar(() => inasistencias.listar({ ...filtros }), [filtros])
  const listaDocentes = useCargar(() => docentes.listar(), [])
  const motivos = useCargar(listarMotivos, [])
  const [form, setForm] = useState<Formulario | null>(null)
  const [ejecutar, estado] = useAccion()
  const [guardarForm, estadoForm] = useAccion()

  const filtro = (campo: keyof Filtros) => (e: { target: { value: string } }) => setFiltros({ ...filtros, [campo]: e.target.value })

  function nueva() {
    estadoForm.limpiar()
    setForm({ id_usuario: '', id_motivo: '', fecha_inicio: hoy(), fecha_fin: hoy(), estado: 'pendiente', observacion: '' })
  }

  function editar(i: Inasistencia) {
    estadoForm.limpiar()
    setForm({ ...i, id_usuario: String(i.id_usuario), id_motivo: String(i.id_motivo), observacion: i.observacion ?? '' })
  }

  async function guardar() {
    if (!form) return
    const cuerpo = aCuerpo(form)
    const id = form.id_inasistencia
    const r = await guardarForm(() => (id ? inasistencias.actualizar(id, cuerpo) : inasistencias.crear(cuerpo)))
    if (r.ok) {
      setForm(null)
      estado.limpiar()
      void lista.recargar()
    }
  }

  async function cambiarEstado(i: Inasistencia, nuevo: EstadoInasistencia) {
    const r = await ejecutar(() => inasistencias.actualizar(i.id_inasistencia, aCuerpo({ ...i, estado: nuevo })), `Estado de ${i.docente}: ${nuevo}`)
    if (r.ok) void lista.recargar()
  }

  async function eliminar(i: Inasistencia) {
    const r = await ejecutar(() => inasistencias.eliminar(i.id_inasistencia), 'Inasistencia eliminada')
    if (r.ok) void lista.recargar()
  }

  const motivoElegido = motivos.datos?.find((m) => String(m.id_motivo) === form?.id_motivo)
  const opcionesDocentes = (listaDocentes.datos ?? []).filter((d) => d.activo || String(d.id_usuario) === form?.id_usuario)

  return (
    <section>
      <Encabezado titulo="Inasistencias" accion={<Button variant="contained" startIcon={<Add />} onClick={nueva}>Registrar inasistencia</Button>} />
      <Resultado estado={estado} />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} useFlexGap sx={{ flexWrap: 'wrap', mb: 2 }}>
        <TextField label="Desde" {...propsFecha} value={filtros.desde} onChange={filtro('desde')} />
        <TextField label="Hasta" {...propsFecha} value={filtros.hasta} onChange={filtro('hasta')} />
        <TextField select label="Docente" value={filtros.id_usuario} onChange={filtro('id_usuario')} sx={{ minWidth: 200 }}>
          <MenuItem value="">Todos</MenuItem>
          {(listaDocentes.datos ?? []).map((d) => <MenuItem key={d.id_usuario} value={String(d.id_usuario)}>{d.nombre}</MenuItem>)}
        </TextField>
        <TextField select label="Estado" value={filtros.estado} onChange={filtro('estado')} sx={{ minWidth: 160 }}>
          <MenuItem value="">Todos</MenuItem>
          {ESTADOS.map((s) => <MenuItem key={s} value={s}>{mayuscula(s)}</MenuItem>)}
        </TextField>
      </Stack>

      <Cargando estado={lista} vacio="No hay inasistencias con esos filtros.">
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Docente</TableCell><TableCell>Fechas</TableCell><TableCell>Motivo</TableCell>
                <TableCell>Estado</TableCell><TableCell>Observación</TableCell><TableCell>Registró</TableCell><TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {(lista.datos ?? []).map((i) => (
                <TableRow key={i.id_inasistencia} hover>
                  <TableCell>{i.docente}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {rango(i.fecha_inicio, i.fecha_fin)}
                    <Typography variant="caption" color="text.secondary" component="div">{dias(i.fecha_inicio, i.fecha_fin)} día(s)</Typography>
                  </TableCell>
                  <TableCell>
                    {i.motivo}
                    {i.requiere_justificativo && <Typography variant="caption" color="text.secondary" component="div">Requiere justificativo</Typography>}
                  </TableCell>
                  <TableCell>
                    <TextField
                      select
                      value={i.estado}
                      disabled={estado.ocupado}
                      onChange={(e) => cambiarEstado(i, e.target.value as EstadoInasistencia)}
                      color={COLOR_ESTADO[i.estado]}
                      focused
                      slotProps={{ htmlInput: { 'aria-label': `Estado de la inasistencia de ${i.docente}` } }}
                      sx={{ minWidth: 150 }}
                    >
                      {ESTADOS.map((s) => <MenuItem key={s} value={s}>{mayuscula(s)}</MenuItem>)}
                    </TextField>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 220, color: 'text.secondary' }}>{i.observacion}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{i.registrada_por_nombre}</Typography>
                    <Typography variant="caption" color="text.secondary">{fecha(i.creado_en)}</Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <BotonEditar etiqueta={`inasistencia de ${i.docente}`} onClick={() => editar(i)} />
                    <BotonEliminar etiqueta={`inasistencia de ${i.docente}`} onConfirmar={() => eliminar(i)} deshabilitado={estado.ocupado} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Cargando>

      {form && (
        <Dialogo
          abierto
          titulo={form.id_inasistencia ? 'Editar inasistencia' : 'Nueva inasistencia'}
          error={estadoForm.error}
          ocupado={estadoForm.ocupado}
          alCerrar={() => setForm(null)}
          alGuardar={guardar}
        >
          <TextField select label="Docente" value={form.id_usuario} required fullWidth
            onChange={(e) => setForm({ ...form, id_usuario: e.target.value })} {...errorDe(estadoForm.errores, 'id_usuario')}>
            {opcionesDocentes.map((d) => <MenuItem key={d.id_usuario} value={String(d.id_usuario)}>{d.nombre}</MenuItem>)}
          </TextField>
          <TextField select label="Motivo" value={form.id_motivo} required fullWidth
            onChange={(e) => setForm({ ...form, id_motivo: e.target.value })} {...errorDe(estadoForm.errores, 'id_motivo')}>
            {(motivos.datos ?? []).map((m) => <MenuItem key={m.id_motivo} value={String(m.id_motivo)}>{m.nombre}</MenuItem>)}
          </TextField>
          {motivoElegido?.requiere_justificativo && (
            <Alert severity="info" variant="outlined">Este motivo requiere justificativo: el estado queda pendiente hasta que el docente lo presente.</Alert>
          )}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField label="Desde" {...propsFecha} value={form.fecha_inicio} required fullWidth
              onChange={(e) => {
                const v = e.target.value
                setForm({ ...form, fecha_inicio: v, fecha_fin: form.fecha_fin && form.fecha_fin >= v ? form.fecha_fin : v })
              }}
              {...errorDe(estadoForm.errores, 'fecha_inicio')} />
            <TextField label="Hasta" {...propsFecha} value={form.fecha_fin} required fullWidth
              onChange={(e) => setForm({ ...form, fecha_fin: e.target.value })} {...errorDe(estadoForm.errores, 'fecha_fin')} />
          </Stack>
          <TextField select label="Estado" value={form.estado} fullWidth
            onChange={(e) => setForm({ ...form, estado: e.target.value as EstadoInasistencia })}>
            {ESTADOS.map((s) => <MenuItem key={s} value={s}>{mayuscula(s)}</MenuItem>)}
          </TextField>
          <TextField label="Observación" multiline minRows={2} value={form.observacion} fullWidth
            onChange={(e) => setForm({ ...form, observacion: e.target.value })}
            slotProps={{ htmlInput: { maxLength: 500 } }}
            {...errorDe(estadoForm.errores, 'observacion', 'Opcional. No se publica.')} />
        </Dialogo>
      )}
    </section>
  )
}
