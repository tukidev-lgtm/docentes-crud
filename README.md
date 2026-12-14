# docentes-crud

Sistema de gestión de inasistencias docentes: frontend en React con TypeScript, Material UI y Vite, y API REST en PHP 8.4
sin framework, con MariaDB. Reemplaza la aplicación Java Swing que se conserva en `legacy/`.
La documentación completa está en [`docs/documentacion-docentes-crud.pdf`](docs/documentacion-docentes-crud.pdf).

## Funcionalidades del prototipo

| Pantalla | Quién | Qué hace |
|---|---|---|
| Consulta pública (`#/`) | Cualquiera | Inasistencias por fecha y turno, con grupos y materias afectados. Lee solo la vista `inasistencias_publicas` (sin motivo ni estado). |
| Solicitar acceso (`#/registro`) | Cualquiera | Crea una cuenta **inactiva**. |
| Iniciar sesión (`#/ingresar`) | Cuentas habilitadas | Sesión de PHP con cookie `HttpOnly` y `SameSite=Lax`. |
| Inasistencias | admin, secretaría | Alta, edición, cambio de estado y baja, con filtros. |
| Docentes | admin, secretaría | Alta, edición, baja y reincorporación. Si tiene historial, “eliminar” lo da de baja. |
| Asignaciones | admin, secretaría | Docente por materia y grupo, por año lectivo. |
| Materias / Grupos | admin, secretaría | Alta, edición y baja. |
| Usuarios | admin | Habilitar o desactivar cuentas, asignar roles, crear roles. Siempre queda al menos un admin activo. |

## Entorno local con Docker

Requiere Docker y Node.js.

```sh
docker compose up -d --build                 # MariaDB (127.0.0.1:3307) + API (http://127.0.0.1:8080/api)
cd frontend && npm install && npm run dev    # http://localhost:5173
```

La base se crea la primera vez con `Users.sql`, `Allocations.sql`, `Inasistencias.sql` y datos de
ejemplo (`docker/database/seed-desarrollo.sql`: materias, grupos, docentes y asignaciones, sin cuentas).

**Primer administrador:** regístrese desde “Solicitar acceso” y luego habilite la cuenta:

```sh
docker/habilitar-admin.sh correo@ejemplo.com
```

Para empezar con la base vacía de nuevo: `docker compose down -v && docker compose up -d`.

Otros comandos del frontend: `npm run typecheck` (verifica los tipos) y `npm run build`
(verifica los tipos y genera `frontend/dist/`).

## Máquina virtual (Apache)

La API usa la configuración descrita en la documentación (alias `/api` y la regla
`/api/recurso` → `/api/recurso/index.php`; ver `docker/backend/apache.conf`). Para que el frontend
en desarrollo use la API de la VM:

```sh
cd frontend && VITE_API_TARGET=http://192.168.122.128 npm run dev
```

Alternativa sin Apache: `cd backend/api && php -S 0.0.0.0:8080 router.php`.

## API

Todas las rutas cuelgan de `/api`. Las escrituras exigen `Content-Type: application/json`.
Editar y borrar usan `?id=N`. Los errores devuelven `{"error": "...", "detalles": {campo: mensaje}}`.

| Ruta | Métodos | Acceso |
|---|---|---|
| `registro` | POST `{nombre, correo, contrasena}` | público |
| `sesion` | GET (usuario actual), POST `{correo, contrasena}`, DELETE | público |
| `publico` | GET `?desde&hasta` (por defecto, desde hoy) | público |
| `inasistencias` | GET `?desde&hasta&id_usuario&estado`, POST, PUT, DELETE | admin, secretaría |
| `docentes` | GET `?activos=1`, POST, PUT, DELETE | admin, secretaría |
| `materias`, `grupos`, `asignaciones` | GET, POST, PUT, DELETE | admin, secretaría |
| `motivos` | GET | admin, secretaría |
| `usuarios` | GET, PATCH `{activo?, roles?: [id_rol]}` | admin |
| `roles` | GET, POST | admin |

## Estructura del frontend

```
frontend/src/
  main.tsx, App.tsx, tema.ts   arranque, rutas con hash (#/...) y tema de Material UI
  apiCalls/                    cliente HTTP tipado (cliente.ts), tipos de la API (tipos.ts) y llamadas por recurso
  components/                  una pantalla por archivo; ui.tsx tiene hooks y componentes compartidos
```

## Estructura del backend

```
backend/api/
  bootstrap.php                carga común y manejo de errores (las reglas de la base se traducen a 409/422)
  config/                      .env, conexión PDO, sesión
  utils/                       respuestas JSON y validación
  middleware/                  sesión y roles
  services/                    consultas SQL
  handlers/                    lógica de cada recurso
  public/<recurso>/index.php   endpoints
  router.php                   enrutador para el servidor integrado de PHP
```
