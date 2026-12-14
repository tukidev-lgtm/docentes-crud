import { createContext, useCallback, useContext, useEffect, useState, type DependencyList, type ReactNode } from 'react'
import { Alert, Box, Button, CircularProgress, IconButton, Stack, Tooltip, Typography } from '@mui/material'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import { ApiError, type ErroresCampo } from '../apiCalls/cliente'
import type { EstadoInasistencia, Turno, Usuario } from '../apiCalls/tipos'

export interface Sesion {
  usuario: Usuario | null | undefined
  sesionVencida: () => void
}

export const SesionContext = createContext<Sesion>({ usuario: null, sesionVencida: () => {} })

export const useSesion = () => useContext(SesionContext)

export function useUsuario(): Usuario {
  const { usuario } = useSesion()
  if (!usuario) throw new Error('useUsuario requiere una sesión iniciada')
  return usuario
}

const esApiError = (err: unknown): err is ApiError => err instanceof ApiError

export interface EstadoCarga<T> {
  datos: T | null
  error: string | null
  cargando: boolean
}

export function useCargar<T>(funcion: () => Promise<T>, deps: DependencyList = []) {
  const { sesionVencida } = useSesion()
  const [estado, setEstado] = useState<EstadoCarga<T>>({ datos: null, error: null, cargando: true })

  const recargar = useCallback(async () => {
    setEstado((e) => ({ ...e, cargando: true }))
    try {
      const datos = await funcion()
      setEstado({ datos, error: null, cargando: false })
    } catch (err) {
      if (esApiError(err) && err.status === 401) sesionVencida()
      setEstado({ datos: null, error: err instanceof Error ? err.message : String(err), cargando: false })
    }
  }, deps)

  useEffect(() => {
    void recargar()
  }, [recargar])

  return { ...estado, recargar }
}

export interface EstadoAccion {
  ocupado: boolean
  error: string | null
  errores: ErroresCampo
  mensaje: string | null
  limpiar: () => void
}

export type ResultadoAccion<R> = { ok: true; resultado: R } | { ok: false; resultado?: undefined }

export function useAccion() {
  const { sesionVencida } = useSesion()
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errores, setErrores] = useState<ErroresCampo>({})
  const [mensaje, setMensaje] = useState<string | null>(null)

  const limpiar = useCallback(() => {
    setError(null)
    setErrores({})
    setMensaje(null)
  }, [])

  const ejecutar = useCallback(
    async <R,>(accion: () => Promise<R>, mensajeExito?: string | ((resultado: R) => string)): Promise<ResultadoAccion<R>> => {
      limpiar()
      setOcupado(true)
      try {
        const resultado = await accion()
        setMensaje(typeof mensajeExito === 'function' ? mensajeExito(resultado) : mensajeExito ?? null)
        return { ok: true, resultado }
      } catch (err) {
        if (esApiError(err)) {
          if (err.status === 401) sesionVencida()
          setErrores(err.detalles)
        }
        setError(err instanceof Error ? err.message : String(err))
        return { ok: false }
      } finally {
        setOcupado(false)
      }
    },
    [limpiar, sesionVencida],
  )

  const estado: EstadoAccion = { ocupado, error, errores, mensaje, limpiar }
  return [ejecutar, estado] as const
}

export function Resultado({ estado }: { estado: EstadoAccion }) {
  if (!estado.error && !estado.mensaje) return null
  return (
    <Stack spacing={1} sx={{ mb: 2 }}>
      {estado.error && <Alert severity="error">{estado.error}</Alert>}
      {estado.mensaje && <Alert severity="success" onClose={estado.limpiar}>{estado.mensaje}</Alert>}
    </Stack>
  )
}

export function errorDe(errores: ErroresCampo, campo: string, ayuda?: string) {
  const error = errores[campo]
  return { error: Boolean(error), helperText: error || ayuda }
}

export const propsFecha = { type: 'date', slotProps: { inputLabel: { shrink: true } } } as const

interface BotonEliminarProps {
  onConfirmar: () => void
  deshabilitado?: boolean
  etiqueta: string
}

export function BotonEliminar({ onConfirmar, deshabilitado, etiqueta }: BotonEliminarProps) {
  const [confirmando, setConfirmando] = useState(false)
  useEffect(() => {
    if (!confirmando) return
    const t = setTimeout(() => setConfirmando(false), 4000)
    return () => clearTimeout(t)
  }, [confirmando])

  if (confirmando) {
    return (
      <Button
        size="small"
        color="error"
        variant="contained"
        disabled={deshabilitado}
        onClick={() => {
          setConfirmando(false)
          onConfirmar()
        }}
      >
        ¿Confirmar?
      </Button>
    )
  }
  return (
    <Tooltip title="Eliminar">
      <span>
        <IconButton size="small" aria-label={`Eliminar ${etiqueta}`} disabled={deshabilitado} onClick={() => setConfirmando(true)}>
          <DeleteOutlined fontSize="small" />
        </IconButton>
      </span>
    </Tooltip>
  )
}

export function BotonEditar({ onClick, etiqueta }: { onClick: () => void; etiqueta: string }) {
  return (
    <Tooltip title="Editar">
      <IconButton size="small" aria-label={`Editar ${etiqueta}`} onClick={onClick}>
        <EditOutlined fontSize="small" />
      </IconButton>
    </Tooltip>
  )
}

interface CargandoProps {
  estado: EstadoCarga<readonly unknown[]>
  vacio?: string
  children: ReactNode
}

export function Cargando({ estado, vacio = 'No hay datos.', children }: CargandoProps) {
  if (estado.cargando && !estado.datos) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    )
  }
  if (estado.error && !estado.datos) return <Alert severity="error">{estado.error}</Alert>
  if (estado.datos && estado.datos.length === 0) return <Typography color="text.secondary" sx={{ py: 2 }}>{vacio}</Typography>
  return <>{children}</>
}

export function Encabezado({ titulo, descripcion, accion, nivel = 'h2' }: { titulo: string; descripcion?: ReactNode; accion?: ReactNode; nivel?: 'h1' | 'h2' }) {
  return (
    <Stack direction="row" spacing={2} sx={{ mb: 2, alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap' }} useFlexGap>
      <Box>
        <Typography variant={nivel} component={nivel} gutterBottom={Boolean(descripcion)}>{titulo}</Typography>
        {descripcion && <Typography color="text.secondary">{descripcion}</Typography>}
      </Box>
      {accion}
    </Stack>
  )
}

export function FilaCampos({ children }: { children: ReactNode }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} useFlexGap sx={{ flexWrap: 'wrap', alignItems: { sm: 'flex-start' } }}>
      {children}
    </Stack>
  )
}

const formato = new Intl.DateTimeFormat('es-UY', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })
const formatoLargo = new Intl.DateTimeFormat('es-UY', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
const aFecha = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`)

export const fecha = (iso: string | null | undefined): string => (iso ? formato.format(aFecha(iso)) : '')
export const fechaCorta = (iso: string | null | undefined): string => (iso ? formatoLargo.format(aFecha(iso)) : '')

export function hoy(): string {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export const rango = (desde: string, hasta: string): string =>
  desde === hasta ? fecha(desde) : `${fecha(desde)} – ${fecha(hasta)}`

export const dias = (desde: string, hasta: string): number =>
  Math.round((aFecha(hasta).getTime() - aFecha(desde).getTime()) / 86400000) + 1

export const TURNOS: readonly Turno[] = ['matutino', 'intermedio', 'vespertino', 'nocturno']
export const ESTADOS: readonly EstadoInasistencia[] = ['pendiente', 'justificada', 'injustificada']
export const mayuscula = (t: string): string => (t ? t[0].toUpperCase() + t.slice(1) : t)

export const ir = (ruta: string): void => {
  window.location.hash = `#/${ruta}`
}

export const COLOR_ESTADO: Record<EstadoInasistencia, 'warning' | 'success' | 'error'> = {
  pendiente: 'warning',
  justificada: 'success',
  injustificada: 'error',
}
