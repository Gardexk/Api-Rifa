# Sistema de Rifa UNACH

Proyecto de practica para crear una API propia y consumirla desde JavaScript. La aplicacion permite registrar participantes de una rifa, listarlos, editarlos, eliminarlos y elegir un ganador al azar.

## Estructura

```text
.
+-- api/
|   +-- data/participantes.json   # Base de datos local en JSON
|   +-- schema.sql                # Esquema SQL de referencia
|   +-- server.js                 # API REST en Node.js
+-- consume-api-java/
|   +-- index.html                # Cliente web
|   +-- main.js                   # Consumo de la API con AJAX
+-- Sorteo/                       # Primer experimento de sorteo
+-- package.json
```

## Requisitos

- Node.js 18 o superior
- Navegador web

No es necesario instalar dependencias porque la API usa modulos nativos de Node.js.

## Como ejecutar

1. Inicia la API:

```bash
npm start
```

2. Abre el cliente web:

```text
consume-api-java/index.html
```

La API queda disponible en:

```text
http://localhost:9090
```

## Endpoints

| Metodo | Ruta | Descripcion |
| --- | --- | --- |
| GET | `/participantes` | Lista todos los participantes |
| POST | `/guardar` | Registra un participante |
| PUT | `/actualizar/:id` | Actualiza un participante |
| DELETE | `/eliminar/:id` | Elimina un participante |
| GET | `/ganador` | Devuelve un participante aleatorio |

## Formato de participante

```json
{
  "boleto": "1006",
  "nombre": "Diego",
  "apellidos": "Perez Morales",
  "telefono": "9616789012",
  "correo": "diego.perez@example.com"
}
```

## Base de datos

La base de datos reconstruida esta en `api/data/participantes.json` y ya incluye datos de prueba. Cada cambio hecho desde la interfaz se guarda ahi.

Tambien se incluye `api/schema.sql` con una estructura equivalente para crear una tabla `participantes` en una base SQL si despues quieres migrar el proyecto.

## Mejoras aplicadas

- Se reconstruyo la API con Node.js.
- Se agregaron datos iniciales de participantes.
- Se corrigio el boton de eliminar para usar el `id` real del participante.
- Se agrego edicion de participantes.
- Se agrego validacion basica en el backend.
- Se creo el endpoint `/ganador`.
- Se corrigieron clases de Bootstrap (`btn-success`).
- Se actualiza la tabla despues de agregar, editar o eliminar.
