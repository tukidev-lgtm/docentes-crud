import { useMemo, useState } from 'react'
import { Box, Card, CardContent, Chip, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import { listarPublico } from '../apiCalls/recursos'
import type { FilaPublica, Turno } from '../apiCalls/tipos'
import { Cargando, Encabezado, TURNOS, dias, fechaCorta, hoy, mayuscula, propsFecha, rango, useCargar } from './ui'

interface GrupoAfectado {
  grupo: string
  materia: string
  turno: Turno
}

interface InasistenciaPublica {
  id_inasistencia: number
  docente: string
  fecha_inicio: string
  fecha_fin: string
  grupos: GrupoAfectado[]
}

function agrupar(filas: FilaPublica[]): InasistenciaPublica[] {
  const porId = new Map<number, InasistenciaPublica>()
  for (const f of filas) {
    let item = porId.get(f.id_inasistencia)
    if (!item) {
      item = { id_inasistencia: f.id_inasistencia, docente: f.docente, fecha_inicio: f.fecha_inicio, fecha_fin: f.fecha_fin, grupos: [] }
      porId.set(f.id_inasistencia, item)
    }
    if (f.grupo && f.materia && f.turno) item.grupos.push({ grupo: f.grupo, materia: f.materia, turno: f.turno })
  }
  return [...porId.values()]
}

export default function Publico() {
  const [desde, setDesde] = useState(hoy())
  const [hasta, setHasta] = useState('')
  const [turno, setTurno] = useState<Turno | ''>('')
  const [buscar, setBuscar] = useState('')
  const estado = useCargar(() => listarPublico({ desde, hasta }), [desde, hasta])

  const inasistencias = useMemo(() => {
    const texto = buscar.trim().toLocaleLowerCase('es')
    return agrupar(estado.datos ?? []).filter((i) => {
      if (turno && !i.grupos.some((g) => g.turno === turno)) return false
      if (!texto) return true
      return (
        i.docente.toLocaleLowerCase('es').includes(texto) ||
        i.grupos.some((g) => `${g.grupo} ${g.materia}`.toLocaleLowerCase('es').includes(texto))
      )
    })
  }, [estado.datos, turno, buscar])

  const hoyIso = hoy()

  return (
    <section>
      <Encabezado nivel="h1" titulo="Consulta de inasistencias" descripcion="Docentes que faltan y grupos afectados. No se publican los motivos." />

      <Paper sx={{ p: 2, mb: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} useFlexGap sx={{ flexWrap: 'wrap' }}>
          <TextField label="Desde" {...propsFecha} value={desde} onChange={(e) => setDesde(e.target.value)} />
          <TextField label="Hasta" {...propsFecha} value={hasta} onChange={(e) => setHasta(e.target.value)} />
          <TextField select label="Turno" value={turno} onChange={(e) => setTurno(e.target.value as Turno | '')} sx={{ minWidth: 160 }}>
            <MenuItem value="">Todos</MenuItem>
            {TURNOS.map((t) => <MenuItem key={t} value={t}>{mayuscula(t)}</MenuItem>)}
          </TextField>
          <TextField type="search" label="Buscar docente, grupo o materia" placeholder="Ej.: 3B, Historia" value={buscar}
            onChange={(e) => setBuscar(e.target.value)} sx={{ flexGrow: 1, minWidth: 240 }} />
        </Stack>
      </Paper>

      <Cargando estado={{ ...estado, datos: estado.datos && inasistencias }} vacio="No hay inasistencias registradas para esas fechas.">
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {inasistencias.map((i) => {
            const enCurso = i.fecha_inicio <= hoyIso && i.fecha_fin >= hoyIso
            const cantidad = dias(i.fecha_inicio, i.fecha_fin)
            return (
              <Card key={i.id_inasistencia}>
                <CardContent>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 650 }}>{i.docente}</Typography>
                    {enCurso && <Chip label="Hoy" color="warning" size="small" />}
                  </Stack>
                  <Typography color="text.secondary" variant="body2" sx={{ mb: 1 }}>
                    {i.fecha_inicio === i.fecha_fin ? fechaCorta(i.fecha_inicio) : rango(i.fecha_inicio, i.fecha_fin)}
                    {' · '}{cantidad} {cantidad === 1 ? 'día' : 'días'}
                  </Typography>
                  {i.grupos.length > 0 ? (
                    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                      {i.grupos.map((g) => (
                        <Chip key={`${g.grupo}-${g.materia}`} size="small" variant="outlined" color="primary"
                          label={<><strong>{g.grupo}</strong> {g.materia} · {g.turno}</>} />
                      ))}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">Sin grupos asignados este año.</Typography>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </Box>
      </Cargando>
    </section>
  )
}
