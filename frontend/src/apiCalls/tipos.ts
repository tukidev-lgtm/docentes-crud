export type NombreRol = 'admin' | 'secretaria' | 'docente' | (string & {})
export type Turno = 'matutino' | 'intermedio' | 'vespertino' | 'nocturno'
export type EstadoInasistencia = 'pendiente' | 'justificada' | 'injustificada'

export interface Usuario {
  id_usuario: number
  nombre: string
  correo: string | null
  activo: boolean
  creado_en: string
  tiene_cuenta: boolean
  roles: NombreRol[]
}

export interface Rol {
  id_rol: number
  nombre: NombreRol
  descripcion: string | null
}

export interface Materia {
  id_materia: number
  nombre: string
}

export interface Grupo {
  id_grupo: number
  nombre: string
  anio_lectivo: number
  turno: Turno
}

export interface Asignacion {
  id_asignacion: number
  id_usuario: number
  docente: string
  docente_activo: boolean
  id_materia: number
  materia: string
  id_grupo: number
  grupo: string
  anio_lectivo: number
  turno: Turno
}

export interface Motivo {
  id_motivo: number
  nombre: string
  requiere_justificativo: boolean
}

export interface Inasistencia {
  id_inasistencia: number
  id_usuario: number
  docente: string
  id_motivo: number
  motivo: string
  requiere_justificativo: boolean
  fecha_inicio: string
  fecha_fin: string
  estado: EstadoInasistencia
  observacion: string | null
  registrada_por: number
  registrada_por_nombre: string
  creado_en: string
}

export interface FilaPublica {
  id_inasistencia: number
  docente: string
  fecha_inicio: string
  fecha_fin: string
  grupo: string | null
  turno: Turno | null
  materia: string | null
}

export interface DatosInasistencia {
  id_usuario: number | null
  id_motivo: number | null
  fecha_inicio: string
  fecha_fin: string
  estado: EstadoInasistencia
  observacion: string | null
}

export interface DatosDocente {
  nombre: string
  correo: string | null
  activo?: boolean
}

export interface DatosGrupo {
  nombre: string
  anio_lectivo: number
  turno: Turno
}

export interface DatosAsignacion {
  id_usuario: number | null
  id_materia: number | null
  id_grupo: number | null
}

export interface Mensaje {
  mensaje: string
}
