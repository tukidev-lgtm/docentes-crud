export type ErroresCampo = Record<string, string>
export type Parametros = Record<string, string | number | null | undefined>

export class ApiError extends Error {
  readonly status: number
  readonly detalles: ErroresCampo

  constructor(mensaje: string, status: number, detalles?: ErroresCampo) {
    super(mensaje)
    this.status = status
    this.detalles = detalles ?? {}
  }
}

interface Opciones {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  params?: Parametros
}

const BASE = import.meta.env.VITE_API_BASE || '/api'

export async function api<T>(ruta: string, { method = 'GET', body, params }: Opciones = {}): Promise<T> {
  let url = `${BASE}/${ruta}`
  if (params) {
    const qs = new URLSearchParams()
    for (const [clave, valor] of Object.entries(params)) {
      if (valor !== '' && valor != null) qs.append(clave, String(valor))
    }
    if (qs.size) url += `?${qs}`
  }
  const headers: Record<string, string> = { Accept: 'application/json' }
  const opciones: RequestInit = { method, credentials: 'same-origin', headers }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    opciones.body = JSON.stringify(body)
  }
  let respuesta: Response
  try {
    respuesta = await fetch(url, opciones)
  } catch {
    throw new ApiError('No se pudo conectar con el servidor', 0)
  }
  const datos: unknown = await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    const error = (datos ?? {}) as { error?: string; detalles?: ErroresCampo }
    throw new ApiError(error.error || `Error ${respuesta.status}`, respuesta.status, error.detalles)
  }
  return datos as T
}

export interface Recurso<T, D, C = unknown, A = unknown, E = { mensaje: string }> {
  listar: (params?: Parametros) => Promise<T[]>
  crear: (datos: D) => Promise<C>
  actualizar: (id: number, datos: D) => Promise<A>
  eliminar: (id: number) => Promise<E>
}

export function recurso<T, D, C = unknown, A = unknown, E = { mensaje: string }>(nombre: string): Recurso<T, D, C, A, E> {
  return {
    listar: (params) => api<T[]>(nombre, { params }),
    crear: (datos) => api<C>(nombre, { method: 'POST', body: datos }),
    actualizar: (id, datos) => api<A>(nombre, { method: 'PUT', params: { id }, body: datos }),
    eliminar: (id) => api<E>(nombre, { method: 'DELETE', params: { id } }),
  }
}
