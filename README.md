# APIRestBackend_Grupo3

### Proyecto del Segundo Bimestre sobre una API Rest Backend Multitecnologia (TypeScript + NestJS) de E-Commerce considerando el ejemplo usando SpringBoot para comparar soluciones equivalentes en varios stacks de desarrollo, manteniendo las mismas reglas de negocio, la misma estructura funcional.

# API REST E-commerce — Grupo 3 (TypeScript + NestJS)

Equivalente funcional del laboratorio Spring Boot (E-commerce)
implementado en:
\*\*NestJS + TypeORM + PostgreSQL + JWT Swagger\*\*.

## 1. Arquitectura del proyecto

```
src/
 ├─ main.ts                     # bootstrap: ValidationPipe, filtro global, Swagger, CORS
 ├─ app.module.ts                # conexión TypeORM y registro de módulos
 ├─ auth/                        # login + JWT + Guard
 │   ├─ auth.module.ts
 │   ├─ auth.service.ts
 │   ├─ auth.controller.ts       # POST /api/users/login
 │   ├─ jwt.strategy.ts
 │   ├─ jwt-auth.guard.ts
 │   └─ dto/login.dto.ts
 ├─ users/
 │   ├─ entities/user.entity.ts
 │   ├─ dto/{register-user,update-user,user-response}.dto.ts
 │   ├─ users.service.ts
 │   ├─ users.controller.ts      # register, get, put, delete
 │   └─ users.module.ts
 ├─ products/
 │   ├─ entities/product.entity.ts
 │   ├─ dto/product-request.dto.ts
 │   ├─ products.service.ts
 │   ├─ products.controller.ts
 │   └─ products.module.ts
 ├─ receipts/
 │   ├─ entities/{receipt,receipt-item}.entity.ts
 │   ├─ dto/{receipt-item-request,create-receipt-request,receipt-response}.dto.ts
 │   ├─ receipts.service.ts      # cálculo de total + descuento de stock (transacción)
 │   ├─ receipts.controller.ts
 │   └─ receipts.module.ts
 └─ common/
     ├─ dto/api-error.dto.ts             # equivalente a ApiError
     ├─ exceptions/app-exceptions.ts     # ResourceNotFound / BadRequest / InvalidCredentials
     └─ filters/http-exception.filter.ts # equivalente a GlobalExceptionHandler
```

## 2. Requisitos previos

- Node.js 20 LTS (`node -v`)
- Docker Desktop (para PostgreSQL)
- VS Code con la extensión "REST Client" o Postman/Insomnia instalado

## 3. Pasos para preparar el ambiente en VS Code

1. **Descomprime el proyecto** y ábrelo como carpeta en VS Code (`File > Open Folder`).

2. **Levanta PostgreSQL con Docker**:

   ```bash
   docker compose up -d
   ```

   Esto crea el contenedor `ecommerce_postgres_g3` con la base `ecommerce_g3`
   en el puerto `5432` (usuario `postgres`, password `root`).

3. **Copia el archivo de variables de entorno**:

   ```bash
   cp .env.example .env
   ```

   Si vas a usar el proyecto en equipo, cambia `JWT_SECRET` por un valor propio.
   Cuando es la priemra vez que se levanta los servicios.

4. **Instala las dependencias**:

   ```bash
   npm install
   ```

   Cuando es la priemra vez que se levanta los servicios.

5. **Instala el CLI de Nest globalmente (opcional pero recomendado)**:

   ```bash
   npm i -g @nestjs/cli
   ```

   Cuando es la priemra vez que se levanta los servicios.

6. **Ejecuta el proyecto en modo desarrollo**:

   ```bash
   npm run start:dev
   ```

   Con `synchronize: true` en `app.module.ts`, TypeORM crea las tablas
   automáticamente la primera vez que arranca (equivalente a
   `spring.jpa.hibernate.ddl-auto=update`). **Esto es solo para desarrollo**;
   en producción se recomienda usar migraciones de TypeORM.

7. **Verifica que todo esté arriba**:
   - API: http://localhost:8000
   - Swagger: http://localhost:8000/swagger

## 4. Reglas de negocio replicadas (igual que el laboratorio Spring Boot)

- El cliente **nunca** envía el total del recibo: se calcula en el backend
  con el precio real almacenado en la tabla `products`.
- Antes de crear un recibo se valida que haya stock suficiente por cada ítem.
- Al confirmar el recibo, el stock se descuenta automáticamente
  (`receipts.service.ts`, dentro de una transacción con bloqueo pesimista
  para evitar condiciones de carrera si dos compras llegan a la vez).
- Las contraseñas se cifran con `bcrypt` (10 salt rounds) y **nunca** se
  devuelven en las respuestas (`@Exclude()` + DTOs de respuesta explícitos).
- Los montos se manejan como `decimal(10,2)` en la base de datos.
- Todos los errores se centralizan en un único formato JSON (`ApiError`) a
  través de `GlobalExceptionFilter`.

## 5. Diferencia clave frente al laboratorio Spring Boot: JWT + Guards

El laboratorio de referencia no emite token en el login.
Este grupo exige JWT + Guards, así que se añadió:

- `POST /api/users/login` devuelve `{ accessToken, user }`.
- Los endpoints de escritura (`POST/PUT/DELETE`) de `products` y **todos**
  los de `receipts`, además de lectura/edición/borrado de `users`, requieren
  el header:
  ```
  Authorization: Bearer <accessToken>
  ```
- El registro de usuario (`POST /api/users/register`) y la lectura de
  productos (`GET /api/products`, `GET /api/products/{id}`) quedan públicos,
  igual que en un catálogo real de e-commerce.

## 6. Endpoints disponibles

| Entidad  | Método | Ruta                        | Protegido |
| -------- | ------ | --------------------------- | --------- |
| Users    | POST   | /api/users/register         | No        |
| Users    | POST   | /api/users/login            | No        |
| Users    | GET    | /api/users/{id}             | Sí        |
| Users    | PUT    | /api/users/{id}             | Sí        |
| Users    | DELETE | /api/users/{id}             | Sí        |
| Products | POST   | /api/products               | Sí        |
| Products | GET    | /api/products               | No        |
| Products | GET    | /api/products/{id}          | No        |
| Products | PUT    | /api/products/{id}          | Sí        |
| Products | DELETE | /api/products/{id}          | Sí        |
| Receipts | POST   | /api/receipts               | Sí        |
| Receipts | GET    | /api/receipts               | Sí        |
| Receipts | GET    | /api/receipts/{id}          | Sí        |
| Receipts | GET    | /api/receipts/user/{userId} | Sí        |
| Receipts | DELETE | /api/receipts/{id}          | Sí        |

## 7. Prueba rápida (Postman / REST Client)

```http
### 1. Registrar usuario
POST http://localhost:8000/api/users/register
Content-Type: application/json

Lo intentamos con un usuario ya creado para ejemplo
{
  "firstName": "David",
  "lastName": "Egas",
  "email": "nachoegas@egmail.com",
  "password": "contraseña_segura",
  "address": "Quito",
  "phoneNumber": "0998382616"
}

### 2. Login (guarda el accessToken de la respuesta)
POST http://localhost:8000/api/users/login
Content-Type: application/json

{
  "email": "nachoegas@egmail.com",
  "password": "contraseña_segura"
}

### 3. Crear producto (requiere Authorization: Bearer <token>)
POST http://localhost:8000/api/products
Content-Type: application/json
Authorization: Bearer {{accessToken}}

{
  "name": "Laptop Lenovo",
  "price": 850.99,
  "description": "Laptop para desarrollo de software",
  "amount": 10,
  "imageUrl": "https://example.com/laptop.jpg"
}

### 4. Crear recibo (requiere Authorization: Bearer <token>)
POST http://localhost:8000/api/receipts
Content-Type: application/json
Authorization: Bearer {{accessToken}}

{
  "userId": 1,
  "items": [
    { "productId": 1, "quantity": 2 }
  ]
}
```

## 8. Comandos útiles

```bash
docker compose up -d       # levantar PostgreSQL
docker compose down        # detener PostgreSQL
docker compose down -v     # detener y borrar los datos (reinicia la BD)
docker compose stop        # detener la base de datos sin borrar los datos
npm run start:dev          # correr en modo watch
npm run build              # compilar a dist/
```
## 9. Video de la ejecucion del proyecto:
https://epnecuador-my.sharepoint.com/:v:/g/personal/david_egas_epn_edu_ec/IQBIdGa91QNuRq-rTardqcafAVjvOXy8rAC_tm-9up7IcOs?nav=eyJyZWZlcnJhbEluZm8iOnsicmVmZXJyYWxBcHAiOiJPbmVEcml2ZUZvckJ1c2luZXNzIiwicmVmZXJyYWxBcHBQbGF0Zm9ybSI6IldlYiIsInJlZmVycmFsTW9kZSI6InZpZXciLCJyZWZlcnJhbFZpZXciOiJNeUZpbGVzTGlua0NvcHkifX0&e=bIdEhQ 
