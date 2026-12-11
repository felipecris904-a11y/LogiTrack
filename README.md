
<div align="center">

# 📦 LogiTrack S.A.

### LOGISTICS COMMAND CENTER

Sistema integral de gestión logística, inventarios y trazabilidad empresarial.

![Java](https://img.shields.io/badge/Java-21-orange?style=for-the-badge&logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-Backend-6DB33F?style=for-the-badge&logo=springboot)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?style=for-the-badge&logo=mysql)
![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![JWT](https://img.shields.io/badge/JWT-Security-8B5CF6?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Functional-22C55E?style=for-the-badge)

---

**Gestiona. Controla. Optimiza.**

</div>

## 📖 Descripción

LogiTrack S.A. es una aplicación web Full Stack desarrollada
para administrar productos, bodegas, inventarios y operaciones
logísticas desde una plataforma centralizada.

El sistema permite controlar entradas, salidas y transferencias
de productos, consultar estadísticas y mantener la trazabilidad
de las operaciones mediante registros de auditoría.

Cuenta con un dashboard interactivo, autenticación JWT,
control de acceso basado en roles y una base de datos relacional.

## 🚀 Características principales

### Dashboard inteligente

- Indicadores de inventario.
- Gráficas interactivas.
- Contadores animados.
- Distribución de stock por bodega.
- Indicadores de capacidad de almacenamiento.
- Historial de movimientos recientes.
- Notificaciones de stock bajo.
- Modo oscuro y modo claro.

### Gestión de productos

- Registro de productos.
- Edición y eliminación.
- Búsqueda dinámica.
- Filtros por categoría y disponibilidad.
- Control de existencias.

### Gestión de bodegas

- Registro de centros de almacenamiento.
- Administración de capacidades.
- Identificación de encargados.
- Indicadores de ocupación.
- Validación de espacio disponible.

### Movimientos de inventario

- Entradas de productos.
- Salidas de productos.
- Transferencias entre bodegas.
- Operaciones con múltiples productos.
- Validación de stock y capacidad.
- Historial y filtros por fecha.

### Reportes e inteligencia

- Estadísticas generales.
- Productos más movidos.
- Inventario por bodega.
- Exportación CSV compatible con Excel.
- Impresión y generación de PDF mediante el navegador.

### Centro de auditoría

- Registro de operaciones INSERT, UPDATE y DELETE.
- Identificación del usuario responsable.
- Fecha y hora de las operaciones.
- Comparación de valores anteriores y nuevos.
- Acceso exclusivo para administradores.

## 🛠️ Tecnologías utilizadas

| Tecnología | Función |
|---|---|
| Java 21 | Lenguaje principal |
| Spring Boot | Framework backend |
| Spring Security | Seguridad y autorización |
| Spring Data JPA | Persistencia de datos |
| Hibernate | Mapeo objeto-relacional |
| MySQL | Base de datos |
| JWT | Autenticación |
| BCrypt | Hash de contraseñas |
| Lombok | Reducción de código repetitivo |
| Swagger / OpenAPI | Documentación de la API |
| HTML5 | Estructura del frontend |
| CSS3 | Diseño visual |
| JavaScript | Interactividad |
| Chart.js | Gráficas estadísticas |
| Lucide | Iconografía |
| Maven | Gestión de dependencias |
| Git y GitHub | Control de versiones |

## 🏗️ Arquitectura del sistema

El proyecto utiliza una arquitectura por capas para separar
las responsabilidades y facilitar el mantenimiento.

```mermaid
flowchart TD
    A[Usuario] --> B[Frontend HTML CSS JavaScript]
    B --> C[API REST]
    C --> D[Spring Security JWT]
    D --> E[Controllers]
    E --> F[Services]
    F --> G[Repositories]
    G --> H[(MySQL)]
    F --> I[Auditoria AOP]
    I --> G

    style B fill:#2563eb,color:#fff
    style D fill:#7c3aed,color:#fff
    style F fill:#15803d,color:#fff
    style H fill:#b45309,color:#fff
```

## 📂 Estructura del proyecto

```text
LogiTrack/
│
├── src/
│   ├── main/
│   │   ├── java/com/logitrack/
│   │   │   ├── audit/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── enums/
│   │   │   ├── exception/
│   │   │   ├── model/
│   │   │   ├── repository/
│   │   │   ├── security/
│   │   │   ├── service/
│   │   │   └── LogitrackApplication.java
│   │   │
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── css/
│   │       │   ├── js/
│   │       │   ├── index.html
│   │       │   └── dashboard.html
│   │       ├── application.properties
│   │       ├── schema.sql
│   │       └── data.sql
│   │
│   └── test/
│
├── .gitignore
├── pom.xml
└── README.md
```

## 🗄️ Modelo de base de datos

El sistema está compuesto por siete entidades principales.

```mermaid
erDiagram
    USUARIOS ||--o{ MOVIMIENTOS : registra
    BODEGAS o|--o{ MOVIMIENTOS : origen
    BODEGAS o|--o{ MOVIMIENTOS : destino
    BODEGAS ||--o{ INVENTARIOS : contiene
    PRODUCTOS ||--o{ INVENTARIOS : pertenece
    MOVIMIENTOS ||--|{ DETALLE_MOVIMIENTOS : incluye
    PRODUCTOS ||--o{ DETALLE_MOVIMIENTOS : referencia

    USUARIOS {
        bigint id PK
        string nombre
        string username
        string email
        string password
        string rol
    }

    BODEGAS {
        bigint id PK
        string nombre
        string ubicacion
        int capacidad
        string encargado
    }

    PRODUCTOS {
        bigint id PK
        string nombre
        string categoria
        decimal precio
        int stock
    }

    INVENTARIOS {
        bigint id PK
        bigint bodega_id FK
        bigint producto_id FK
        int cantidad
    }

    MOVIMIENTOS {
        bigint id PK
        datetime fecha
        string tipo
        bigint usuario_id FK
        bigint bodega_origen_id FK
        bigint bodega_destino_id FK
    }

    DETALLE_MOVIMIENTOS {
        bigint id PK
        bigint movimiento_id FK
        bigint producto_id FK
        int cantidad
    }

    AUDITORIAS {
        bigint id PK
        string entidad
        bigint entidad_id
        string usuario
        string tipo_operacion
        datetime fecha
        text valores_anteriores
        text valores_nuevos
    }
```

## 📐 Diagrama de clases UML

El siguiente diagrama representa las principales clases
del dominio de LogiTrack, sus atributos y relaciones.

```mermaid
classDiagram
    direction TB

    class Usuario {
        -Long id
        -String nombre
        -String username
        -String email
        -String password
        -Rol rol
    }

    class Bodega {
        -Long id
        -String nombre
        -String ubicacion
        -Integer capacidad
        -String encargado
    }

    class Producto {
        -Long id
        -String nombre
        -String categoria
        -BigDecimal precio
        -Integer stock
    }

    class Inventario {
        -Long id
        -Bodega bodega
        -Producto producto
        -Integer cantidad
    }

    class Movimiento {
        -Long id
        -LocalDateTime fecha
        -TipoMovimiento tipo
        -Usuario usuario
        -Bodega bodegaOrigen
        -Bodega bodegaDestino
    }

    class DetalleMovimiento {
        -Long id
        -Movimiento movimiento
        -Producto producto
        -Integer cantidad
    }

    class Auditoria {
        -Long id
        -TipoOperacion tipoOperacion
        -String entidad
        -Long entidadId
        -String usuario
        -LocalDateTime fecha
        -String valoresAnteriores
        -String valoresNuevos
    }

    class Rol {
        <<enumeration>>
        ADMIN
        EMPLEADO
    }

    class TipoMovimiento {
        <<enumeration>>
        ENTRADA
        SALIDA
        TRANSFERENCIA
    }

    class TipoOperacion {
        <<enumeration>>
        INSERT
        UPDATE
        DELETE
    }

    Usuario "1" --> "0..*" Movimiento : registra
    Bodega "1" --> "0..*" Inventario : almacena
    Producto "1" --> "0..*" Inventario : existencia
    Bodega "0..1" <-- "0..*" Movimiento : origen
    Bodega "0..1" <-- "0..*" Movimiento : destino
    Movimiento "1" *-- "1..*" DetalleMovimiento : contiene
    Producto "1" --> "0..*" DetalleMovimiento : referencia

    Usuario --> Rol
    Movimiento --> TipoMovimiento
    Auditoria --> TipoOperacion
```

### Principios de diseño

- Encapsulamiento de atributos.
- Separación de responsabilidades.
- Programación orientada a objetos.
- Arquitectura por capas.
- Uso de DTO para el intercambio de información.
- Persistencia mediante JPA y Hibernate.
- Auditoría mediante programación orientada a aspectos.
- Control de acceso basado en roles.



## 🔐 Seguridad

LogiTrack implementa:

- Autenticación mediante JSON Web Tokens.
- Firma de tokens con HS256.
- Expiración de tokens de 3600 segundos.
- Hash de contraseñas.
- Variables de entorno para las credenciales.
- Control de acceso basado en roles.
- Protección de endpoints mediante Spring Security.
- Validación de solicitudes.
- Manejo centralizado de excepciones.

### Roles y permisos

| Funcionalidad | ADMIN | EMPLEADO |
|---|:---:|:---:|
| Dashboard | ✅ | ✅ |
| Consultar productos | ✅ | ✅ |
| Administrar productos | ✅ | ❌ |
| Consultar bodegas | ✅ | ✅ |
| Administrar bodegas | ✅ | ❌ |
| Registrar movimientos | ✅ | ✅ |
| Consultar reportes | ✅ | ✅ |
| Consultar auditorías | ✅ | ❌ |
| Registrar usuarios | ✅ | ❌ |

## ⚙️ Instalación y configuración

### Requisitos

- Java JDK 21.
- MySQL.
- Git.
- IntelliJ IDEA o un IDE compatible.
- Maven Wrapper incluido en el proyecto.

### 1. Clonar el repositorio

```bash
git clone https://github.com/felipecris904-a11y/LogiTrack.git
cd LogiTrack
```

### 2. Crear la base de datos

Desde MySQL o DBeaver:

```sql
CREATE DATABASE IF NOT EXISTS logitrack_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Crear una cuenta local de MySQL llamada `logitrack_user`
con permisos sobre `logitrack_db`.

Ejecutar `schema.sql` y posteriormente `data.sql`
sobre la base de datos creada.

### 3. Configurar variables de entorno

Configurar las siguientes variables en IntelliJ IDEA
o en el entorno de ejecución:

| Variable | Descripción |
|---|---|
| DB_PASSWORD | Contraseña del usuario de MySQL |
| JWT_SECRET | Clave aleatoria de al menos 32 bytes codificada en Base64 |

Las credenciales reales no deben almacenarse en GitHub.

### 4. Configurar el primer administrador

Una instalación nueva requiere aprovisionar un usuario ADMIN
desde un procedimiento local autorizado, utilizando una
contraseña procesada mediante BCrypt.

El registro público se encuentra deshabilitado.

Los usuarios adicionales son registrados por un administrador
y reciben el rol EMPLEADO.

### 5. Ejecutar el proyecto

En Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

En Linux o macOS:

```bash
./mvnw spring-boot:run
```

También puede ejecutarse directamente desde
`LogitrackApplication.java` en IntelliJ IDEA.

## 🌐 Acceso al sistema

| Servicio | URL |
|---|---|
| Inicio de sesión | http://localhost:8080/index.html |
| Dashboard | http://localhost:8080/dashboard.html |
| Swagger UI | http://localhost:8080/swagger-ui/index.html |
| OpenAPI | http://localhost:8080/v3/api-docs |

## 🔌 Endpoints principales

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /auth/login | Iniciar sesión |
| POST | /auth/register | Registrar usuario |
| GET | /productos | Consultar productos |
| POST | /productos | Crear producto |
| PUT | /productos/{id} | Actualizar producto |
| DELETE | /productos/{id} | Eliminar producto |
| GET | /productos/stock-bajo | Consultar alertas |
| GET | /bodegas | Consultar bodegas |
| POST | /bodegas | Crear bodega |
| PUT | /bodegas/{id} | Actualizar bodega |
| DELETE | /bodegas/{id} | Eliminar bodega |
| GET | /movimientos | Consultar movimientos |
| POST | /movimientos | Registrar movimiento |
| GET | /movimientos/fechas | Filtrar por fechas |
| GET | /reportes/resumen | Estadísticas generales |
| GET | /auditorias | Consultar auditorías |

Los endpoints protegidos requieren un token JWT válido
mediante el encabezado Authorization: Bearer.

## 🧪 Pruebas funcionales

Durante el desarrollo se realizaron pruebas manuales de:

- Autenticación de usuarios.
- Registro de productos y bodegas.
- Entradas de inventario.
- Salidas de inventario.
- Transferencias entre bodegas.
- Validación de stock insuficiente.
- Validación de capacidad.
- Restricciones de acceso por roles.
- Respuestas HTTP 403 ante operaciones no autorizadas.
- Visualización de estadísticas.


## 🎓 Contexto académico

Proyecto desarrollado como parte del proceso de formación
en desarrollo de software en Campuslands.

El objetivo es aplicar conocimientos de programación orientada
a objetos, bases de datos, arquitectura de software,
seguridad, desarrollo web y control de versiones.

## 🔮 Mejoras futuras

- Integración de códigos QR.
- Lectura de códigos de barras.
- Notificaciones por correo electrónico.
- Exportación nativa a Excel.
- Automatización de procesos logísticos.
- Despliegue en la nube.
- Aprovisionamiento automatizado del primer administrador.

---

<div align="center">

### LogiTrack S.A. — Logistics Command Center

**Desarrollado con Java, Spring Boot y tecnología web.**

![Version](https://img.shields.io/badge/Version-1.0.0-blue?style=for-the-badge)

</div>
