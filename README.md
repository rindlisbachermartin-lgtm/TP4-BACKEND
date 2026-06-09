# Backend API - Control de Gastos (TP4)

Esta es una API RESTful desarrollada con Node.js y Express para la gestión y control de gastos personales. Se utiliza como backend para una aplicación frontend en React.

## Tecnologías Utilizadas

- **Node.js** y **Express**: Para la creación del servidor y manejo de rutas.
- **CORS**: Middleware para permitir peticiones desde otros orígenes (ej. el frontend).
- **Dotenv**: Para el manejo de variables de entorno (como el puerto del servidor).
- **Nodemon**: (Dependencia de desarrollo) Para reiniciar automáticamente el servidor al detectar cambios en el código.

## Estructura de Datos (Modelo)

Los datos se guardan en memoria de forma temporal. Cada gasto tiene la siguiente estructura:

```json
{
  "id": 1,
  "descripcion": "Supermercado",
  "monto": 15000,
  "categoriaId": 1,
  "fecha": "2023-10-25T10:00:00.000Z"
}
```

> **Nota sobre categorías:** Internamente se maneja con `categoriaId`, pero al responder a peticiones `GET`, la API transforma automáticamente este ID al nombre de la categoría (ej. `"comida"`) para mantener la compatibilidad con el frontend.



## Endpoints Disponibles

La API corre por defecto en `http://localhost:3001`.

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/` | Ruta de prueba. Devuelve un HTML básico. |
| `GET` | `/info` | Devuelve la cantidad de gastos registrados y la fecha/hora actual. |
| `GET` | `/api/categorias` | Retorna un array con todas las categorías válidas. |
| `GET` | `/api/gastos/resumen` | Retorna un objeto con el monto `total` gastado y el `mayorGasto`. |
| `GET` | `/api/gastos` | Retorna todos los gastos. Acepta query param `?categoria=nombre` para filtrar. |
| `GET` | `/api/gastos/:id` | Retorna un gasto específico por su ID. Si no existe, devuelve error 404. |
| `POST` | `/api/gastos` | Agrega un nuevo gasto. Requiere `descripcion` y `monto` (> 0) en el body. |
| `PUT` | `/api/gastos/:id` | Actualiza un gasto existente. |
| `DELETE` | `/api/gastos/:id` | Elimina un gasto por su ID. Devuelve 204 si tiene éxito o 404 si no existe. |

## Manejo de Errores

Se implementó un middleware personalizado que captura errores no controlados y responde con un código `500` para evitar la caída inesperada del servidor y proporcionar mensajes claros.
