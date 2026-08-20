# Sistema Backend de Turnos y Reservas

## Descripción

API REST para la gestión de un sistema de turnos y reservas. Permite administrar un catálogo de **servicios** (`services`) y las **reservas** (`bookings`) que los clientes hacen sobre esos servicios, con filtros, paginación, orden, validación de datos, relaciones entre entidades vía `ObjectId` + `populate`, vistas server-side y actualizaciones en tiempo real.

El proyecto está organizado en **arquitectura en capas**:

```
Router → (Validación con Zod) → Controller → Service → Repository → DAO → Model (Mongoose) → MongoDB
```

Cada capa solo conoce a la inmediatamente inferior, y la validación de entrada ocurre en la capa de rutas, **antes** de que el request llegue al controller, al service o a la base de datos.

## Tecnologías utilizadas

- **Node.js** + **Express** — servidor HTTP y ruteo
- **MongoDB Atlas** + **Mongoose** — persistencia de datos
- **Zod** — validación de datos de entrada (body, params y query)
- **Socket.IO** — actualizaciones en tiempo real
- **Express-Handlebars** — vistas renderizadas en el servidor
- **dotenv** — variables de entorno

## Instalación

1. Clonar el repositorio:

```bash
git clone <URL_DEL_REPOSITORIO>
cd turnos-api
```

2. Instalar las dependencias:

```bash
npm install
```

## Variables de entorno

El proyecto usa variables de entorno para todos los valores configurables. Copiá `.env.example` a `.env` y completá tus propios valores:

```bash
cp .env.example .env
```

| Variable    | Descripción                                          | Ejemplo                                   |
|-------------|-------------------------------------------------------|--------------------------------------------|
| `PORT`      | Puerto en el que corre el servidor                    | `8080`                                     |
| `APP_NAME`  | Nombre de la aplicación                                | `Sistema Backend de Turnos y Reservas`     |
| `APP_ENV`   | Entorno de ejecución                                   | `development`                              |
| `MONGO_URI` | Cadena de conexión a MongoDB Atlas                     | `mongodb+srv://usuario:pass@cluster.mongodb.net/turnos-api` |

`.env` **no** se sube al repositorio (está en `.gitignore`); `.env.example` sí, como guía de qué variables hacen falta.

## Ejecución

Iniciar el servidor:

```bash
npm start
```

Modo desarrollo (reinicio automático con `--watch`):

```bash
npm run dev
```

Con el servidor corriendo:

- API: `http://localhost:8080/api/services`, `http://localhost:8080/api/bookings`
- Vista de servicios: `http://localhost:8080/services`
- Vista en tiempo real: `http://localhost:8080/realtime-services`
- Vista de una reserva: `http://localhost:8080/bookings/:bid`

## Estructura del proyecto

```
src/
├── app.js                     # Express, Handlebars, rutas y manejador de errores
├── server.js                  # servidor HTTP + Socket.IO + conexión a MongoDB
├── config/
│   ├── env.config.js          # variables de entorno
│   └── db.config.js           # conexión a MongoDB
├── schemas/                   # esquemas Zod (validación de entrada)
│   ├── common.schema.js       # ObjectId reutilizable
│   ├── service.schema.js      # body/params/query de servicios
│   └── booking.schema.js      # body/params/query de reservas
├── middlewares/
│   ├── validate.js            # validateBody / validateParams / validateQuery (Zod)
│   └── errorHandler.js        # manejador de errores centralizado
├── dao/
│   ├── models/
│   │   ├── service.model.js   # esquema Mongoose de Service
│   │   └── booking.model.js   # esquema Mongoose de Booking
│   ├── ServiceDAO.js          # acceso a datos de servicios (filtros, paginación, orden)
│   └── BookingDAO.js          # acceso a datos de reservas (soporta populate)
├── repositories/
│   ├── ServiceRepository.js   # abstracción sobre ServiceDAO
│   └── BookingRepository.js   # abstracción sobre BookingDAO
├── services/
│   ├── ServiceService.js      # lógica de negocio: filtros, orden, paginación, existencia
│   └── BookingService.js      # lógica de negocio: alta/baja/cantidad de servicios en una reserva
├── controllers/
│   ├── services.controller.js # capa HTTP de servicios (+ emisión de eventos socket)
│   ├── bookings.controller.js # capa HTTP de reservas
│   └── views.controller.js    # renderizado de las vistas Handlebars
├── routes/
│   ├── services.router.js     # aplica los middlewares de validación por ruta
│   ├── bookings.router.js
│   └── views.router.js
├── views/                     # plantillas Handlebars
│   ├── layouts/main.handlebars
│   ├── services.handlebars
│   ├── realtimeServices.handlebars
│   ├── booking.handlebars
│   └── error.handlebars
└── utils/
    └── HttpError.js           # error HTTP con status code, usado por las capas de negocio
public/
├── css/style.css
└── js/realtimeServices.js     # cliente Socket.IO de la vista en tiempo real
.env.example
.gitignore
package.json
README.md
```

### Responsabilidad de cada capa

- **schemas + middlewares/validate.js**: definen y aplican la forma esperada de `body`, `params` y `query` con **Zod**. Si algo no matchea, la request nunca llega al controller ni a la base de datos: responde `400` con el detalle de qué campo falló.
- **routes**: definen qué método HTTP + path dispara qué validación y qué función del controller.
- **controllers**: reciben `req`/`res` (ya validados), llaman al service correspondiente y traducen el resultado (o el error) a una respuesta HTTP.
- **services**: contienen la lógica de negocio que sí necesita la base de datos: armar filtros/orden, paginar, verificar existencia de recursos relacionados, reglas de la reserva (incremento de `quantity`, etc.).
- **repositories**: abstraen el DAO con una interfaz genérica, para que el service no dependa del motor de persistencia.
- **dao**: única capa que sabe que los datos viven en MongoDB (consultas Mongoose, filtros, paginación, `populate`).

## Endpoints principales

### Servicios (`/api/services`)

| Método | Ruta                  | Descripción                                    |
|--------|-----------------------|--------------------------------------------------|
| GET    | `/api/services`       | Lista servicios, con filtros/paginación/orden (ver abajo) |
| GET    | `/api/services/:sid`  | Devuelve un servicio por id                     |
| POST   | `/api/services`       | Crea un nuevo servicio                          |
| PUT    | `/api/services/:sid`  | Actualiza un servicio (no permite modificar `id`) |
| DELETE | `/api/services/:sid`  | Elimina un servicio                             |

**Query params de `GET /api/services`:**

| Param       | Tipo    | Descripción                                            |
|-------------|---------|----------------------------------------------------------|
| `category`  | string  | Filtra por categoría exacta                              |
| `available` | `true`/`false` | Filtra por disponibilidad                          |
| `search`    | string  | Búsqueda parcial (case-insensitive) por nombre            |
| `minPrice`  | number  | Precio mínimo                                             |
| `maxPrice`  | number  | Precio máximo                                              |
| `page`      | number  | Página (default `1`)                                      |
| `limit`     | number  | Resultados por página, máx. 100 (default `10`)            |
| `sort`      | string  | `price`, `-price`, `name`, `-name`, `duration`, `-duration` |

Ejemplo: `GET /api/services?category=peluqueria&available=true&sort=-price&page=1&limit=5`

Respuesta:

```json
{
  "status": "success",
  "payload": [ ],
  "total": 12,
  "page": 1,
  "limit": 5,
  "totalPages": 3
}
```

Body para `POST /api/services`:

```json
{
  "name": "Corte de cabello",
  "description": "Corte y peinado",
  "duration": 30,
  "price": 5000,
  "category": "peluqueria",
  "available": true
}
```

### Reservas (`/api/bookings`)

| Método | Ruta                                    | Descripción                                                        |
|--------|------------------------------------------|-----------------------------------------------------------------------|
| GET    | `/api/bookings`                          | Lista todas las reservas                                            |
| GET    | `/api/bookings/:bid`                     | Devuelve una reserva por id                                          |
| GET    | `/api/bookings/:bid?populate=true`       | Devuelve una reserva con el detalle completo de cada servicio       |
| POST   | `/api/bookings`                          | Crea una reserva (puede iniciarse con `services` vacío)             |
| POST   | `/api/bookings/:bid/services/:sid`       | Agrega un servicio a la reserva (si ya estaba, incrementa `quantity`) |
| PUT    | `/api/bookings/:bid/services/:sid`       | Actualiza la cantidad de un servicio dentro de la reserva (body: `{ "quantity": 3 }`) |
| DELETE | `/api/bookings/:bid/services/:sid`       | Quita un servicio puntual de la reserva                             |
| DELETE | `/api/bookings/:bid/services`            | Vacía todos los servicios de la reserva                             |
| DELETE | `/api/bookings/:bid`                     | Elimina la reserva completa                                         |

Las reservas guardan **referencias**, nunca el objeto completo del servicio:

```json
"services": [
  { "service": "64f1a2b3c4d5e6f7a8b9c0d1", "quantity": 2 }
]
```

Body para `POST /api/bookings`:

```json
{
  "clientName": "Juan Pérez",
  "clientEmail": "juan@example.com",
  "date": "2026-07-10",
  "time": "15:00",
  "status": "pending",
  "services": []
}
```

### Vistas

| Ruta                     | Descripción                                                              |
|---------------------------|---------------------------------------------------------------------------|
| `GET /services`           | Listado de servicios renderizado en el servidor                         |
| `GET /realtime-services`  | Listado de servicios que se actualiza solo por WebSocket, con formulario para crear un servicio y botón para eliminarlo |
| `GET /bookings/:bid`      | Detalle de una reserva con el precio y subtotal de cada servicio (populate) |

## Funcionalidades

- CRUD completo de servicios.
- Filtros, paginación y ordenamiento en `GET /api/services` por query params.
- Reservas con manejo completo de sus servicios: agregar (con incremento de cantidad si se repite), actualizar cantidad, quitar un servicio puntual, vaciar todos los servicios o eliminar la reserva entera. Las referencias se guardan como `{ service: ObjectId, quantity }`.
- Consulta de una reserva con `populate` para traer el detalle de cada servicio en lugar de solo su id.
- **Validación de entrada con Zod** en la capa de rutas: valida `body`, `params` (formato de `ObjectId`) y `query` antes de que el request llegue al controller, al service o a la base de datos.
- Validaciones de negocio en la capa `services` que sí requieren la base de datos (existencia de los recursos relacionados).
- Vistas server-side con Handlebars para navegar el catálogo de servicios y el detalle de una reserva desde el navegador.
- Actualizaciones en tiempo real vía Socket.IO: la vista `/realtime-services` refleja altas, bajas y modificaciones de servicios sin recargar la página.

## Pruebas manuales recomendadas

Con el servidor corriendo y una base de datos vacía, se puede validar el flujo completo con Postman/Thunder Client:

1. `POST /api/services` — crear varios servicios (distintas categorías, precios y disponibilidad).
2. `GET /api/services` — listarlos.
3. `GET /api/services?category=peluqueria&sort=-price&page=1&limit=2` — probar filtros, orden y paginación.
4. `GET /api/services/:sid` — consultar uno por id.
5. `PUT /api/services/:sid` — actualizarlo.
6. `POST /api/bookings` — crear una reserva vacía.
7. `GET /api/bookings/:bid` — consultarla.
8. `POST /api/bookings/:bid/services/:sid` — agregar un servicio (repetir la misma llamada y verificar que `quantity` sube a 2).
9. `PUT /api/bookings/:bid/services/:sid` con `{ "quantity": 5 }` — actualizar la cantidad.
10. `DELETE /api/bookings/:bid/services/:sid` — quitar el servicio.
11. `DELETE /api/bookings/:bid/services` — vaciar la reserva.
12. `GET /api/bookings/:bid?populate=true` — ver el detalle completo (agregar antes algún servicio para verlo poblado).
13. `DELETE /api/bookings/:bid` — eliminar la reserva.
14. `DELETE /api/services/:sid` — eliminar el servicio.

Casos de error a probar:

- `POST /api/services` con campos incompletos → `400` (Zod, sin tocar la base de datos).
- `GET /api/services/123` (id con formato inválido) → `400`.
- `GET /api/services/000000000000000000000000` (id válido pero inexistente) → `404`.
- `POST /api/bookings` con `clientEmail` mal formado → `400` (Zod).
- `POST /api/bookings/:bid/services/:sid` con un `sid` que no existe → `404`.
- `GET /api/bookings/000000000000000000000000` → `404`.

Para revisar los WebSockets: abrir `/realtime-services` en el navegador y, desde Postman, crear o eliminar un servicio — la tabla debería actualizarse sola, sin recargar la página.

## Notas adicionales

- El `id` de cada recurso lo genera MongoDB automáticamente y nunca se toma del body enviado por el cliente (Zod descarta cualquier campo no declarado en el schema, incluido `id`/`_id`).
- Todas las respuestas de la API siguen el formato `{ status, payload }` o `{ status, message }` en caso de error.
- Los errores de negocio se modelan con la clase `HttpError` (`src/utils/HttpError.js`). Los controllers los capturan directamente, y los errores de validación de Zod se propagan con `next(error)` hasta el manejador centralizado (`src/middlewares/errorHandler.js`) — ambos caminos devuelven el mismo formato de respuesta.
- El repositorio no incluye `node_modules`, `.env`, ni ningún dato sensible; ver `.gitignore`.
