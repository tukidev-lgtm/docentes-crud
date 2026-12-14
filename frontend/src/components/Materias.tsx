import { useState } from 'react'
import { Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@mui/material'
import Add from '@mui/icons-material/Add'
import { materias } from '../apiCalls/recursos'
import type { Materia } from '../apiCalls/tipos'
import Dialogo from './Dialogo'
import { BotonEditar, BotonEliminar, Cargando, Encabezado, Resultado, errorDe, useAccion, useCargar } from './ui'

export default function Materias() {
  const lista = useCargar(() => materias.listar(), [])
  const [form, setForm] = useState<{ id_materia?: number; nombre: string } | null>(null)
  const [ejecutar, estado] = useAccion()
  const [guardarForm, estadoForm] = useAccion()

  async function guardar() {
    if (!form) return
    const id = form.id_materia
    const r = await guardarForm(() => (id ? materias.actualizar(id, { nombre: form.nombre }) : materias.crear({ nombre: form.nombre })))
    if (r.ok) {
      setForm(null)
      estado.limpiar()
      void lista.recargar()
    }
  }

  async function eliminar(m: Materia) {
    const r = await ejecutar(() => materias.eliminar(m.id_materia), `Materia ${m.nombre} eliminada`)
    if (r.ok) void lista.recargar()
  }

  const abrir = (f: { id_materia?: number; nombre: string }) => { estadoForm.limpiar(); setForm(f) }

  return (
    <section>
      <Encabezado titulo="Materias" accion={<Button variant="contained" startIcon={<Add />} onClick={() => abrir({ nombre: '' })}>Agregar materia</Button>} />
      <Resultado estado={estado} />
      <Cargando estado={lista} vacio="No hay materias cargadas.">
        <TableContainer component={Paper} sx={{ maxWidth: 640 }}>
          <Table size="small">
            <TableHead><TableRow><TableCell>Nombre</TableCell><TableCell /></TableRow></TableHead>
            <TableBody>
              {(lista.datos ?? []).map((m) => (
                <TableRow key={m.id_materia} hover>
                  <TableCell>{m.nombre}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <BotonEditar etiqueta={m.nombre} onClick={() => abrir(m)} />
                    <BotonEliminar etiqueta={m.nombre} onConfirmar={() => eliminar(m)} deshabilitado={estado.ocupado} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Cargando>

      {form && (
        <Dialogo abierto titulo={form.id_materia ? 'Editar materia' : 'Nueva materia'} error={estadoForm.error} ocupado={estadoForm.ocupado}
          alCerrar={() => setForm(null)} alGuardar={guardar}>
          <TextField label="Nombre" value={form.nombre} required fullWidth autoFocus slotProps={{ htmlInput: { maxLength: 100 } }}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })} {...errorDe(estadoForm.errores, 'nombre')} />
        </Dialogo>
      )}
    </section>
  )
}
