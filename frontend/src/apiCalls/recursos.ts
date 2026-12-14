import { api, recurso, type Parametros } from './cliente'
import type {
  Asignacion, DatosAsignacion, DatosDocente, DatosGrupo, DatosInasistencia,
  FilaPublica, Grupo, Inasistencia, Materia, Motivo, Rol, Usuario,
} from './tipos'

export const docentes = recurso<Usuario, DatosDocente, Usuario, Usuario, { resultado: 'eliminado' | 'desactivado'; mensaje: string }>('docentes')
export const materias = recurso<Materia, { nombre: string }, Materia, Materia>('materias')
export const grupos = recurso<Grupo, DatosGrupo, Grupo, Grupo>('grupos')
export const asignaciones = recurso<Asignacion, DatosAsignacion, { id_asignacion: number }, { id_asignacion: number }>('asignaciones')
export const inasistencias = recurso<Inasistencia, DatosInasistencia, { id_inasistencia: number }, { id_inasistencia: number }>('inasistencias')

export const listarMotivos = () => api<Motivo[]>('motivos')
export const listarPublico = (params: Parametros) => api<FilaPublica[]>('publico', { params })

export const listarUsuarios = () => api<Usuario[]>('usuarios')
export const actualizarUsuario = (id: number, cambios: { activo?: boolean; roles?: number[] }) =>
  api<Usuario>('usuarios', { method: 'PATCH', params: { id }, body: cambios })
export const listarRoles = () => api<Rol[]>('roles')
export const crearRol = (datos: { nombre: string; descripcion: string | null }) =>
  api<Rol>('roles', { method: 'POST', body: datos })
