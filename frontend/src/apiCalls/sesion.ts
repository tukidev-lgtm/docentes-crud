import { api } from './cliente'
import type { Mensaje, Usuario } from './tipos'

export interface DatosRegistro {
  nombre: string
  correo: string
  contrasena: string
}

export const usuarioActual = () => api<Usuario>('sesion')
export const iniciarSesion = (correo: string, contrasena: string) =>
  api<Usuario>('sesion', { method: 'POST', body: { correo, contrasena } })
export const cerrarSesion = () => api<Mensaje>('sesion', { method: 'DELETE' })
export const registrarse = (datos: DatosRegistro) =>
  api<{ id_usuario: number; mensaje: string }>('registro', { method: 'POST', body: datos })
