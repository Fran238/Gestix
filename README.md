# 💻 GESTIX - Sistema de Gestión y Administración de Talleres de Reparación

**GESTIX** es una plataforma integral y moderna diseñada específicamente para talleres de soporte y reparación de computadoras, laptops y dispositivos electrónicos.

---

## 🌟 Características Principales

### 1. 📊 Dashboard de Control Integral
- Resumen en tiempo real de equipos en taller (activos, en diagnóstico, en reparación, listos para entrega).
- Métricas financieras de facturación y saldos por cobrar.
- Alertas inmediatas de repuestos con stock crítico.
- Accesos rápidos para nuevas recepciones, productos y cotizaciones.

### 2. 📦 Módulo de Inventarios Avanzado
- **Motor de búsqueda en tiempo real**: Por Nombre, SKU, Categoría o Ubicación.
- **Asignación automática de SKU**: Generación inteligente basada en categoría y timestamp (`GSTX-CAT-PRD-XXXX`).
- **Validación Anti-Duplicados**: Protección estricta contra duplicidad de nombres o códigos SKU.
- **Ajuste de Stock (+ / -)**: Entrada y salida de existencias con registro de auditoría y motivos.

### 3. 🛠️ Recepción de Equipos (Órdenes de Servicio)
- Ingreso de equipos con especificación de marca, modelo, número de serie, contraseña/PIN, accesorios dejados y falla reportada.
- Flujo de estados dinámicos con etiquetas iluminadas: *Recibido -> Diagnóstico -> Presupuestado -> En Reparación -> Listo -> Entregado*.

### 4. 📄 Cotizaciones y Presupuestos
- Creación de presupuestos con cálculo automático de impuestos, refacciones y mano de obra.
- Aprobación rápida con 1 clic.

### 5. 🧾 Facturación y Cobranzas
- Emisión de facturas y recibos con deducción automática del inventario.
- Control de métodos de pago (Efectivo, Tarjeta, Transferencia) y estado de liquidación.

### 6. 👥 Directorio de Clientes
- Registro de clientes con historial completo de órdenes, cotizaciones y facturas asociadas.

### 7. 🛡️ Administración de Usuarios y Permisos Granulares (Admin)
- Login seguro con JWT.
- Matriz de permisos para activar/desactivar accesos independientes por módulo (Inventario, Stock, Órdenes, Cotizaciones, Facturación, Clientes y Usuarios).

---

## 🛠️ Tecnologías Utilizadas

- **Frontend**: Ionic Framework con TypeScript, diseño moderno en blanco y azul marino oscuro, tarjetas iluminadas con efectos Glow.
- **Backend**: C# .NET 8 Web API RESTful con arquitectura limpia.
- **Base de Datos**: SQLite (`gestix.db`) con Entity Framework Core 8.

---

## 🚀 Cómo Iniciar el Proyecto Localmente

### 1. Iniciar el Backend (.NET API)
```bash
cd backend/Gestix.Api
"C:\Program Files\dotnet\dotnet.exe" run --urls "http://localhost:5000"
```
*Swagger disponible en:* `http://localhost:5000/swagger`

### 2. Iniciar el Frontend (Ionic Mobile App)
```bash
cd frontend
npm run dev
```
*App disponible en:* `http://localhost:5173`

---

## 🔑 Credenciales de Acceso Demo

- **Administrador**: `admin@gestix.com` / `Admin123*` (Acceso total y configuración de permisos).
- **Técnico**: `tecnico@gestix.com` / `Tecnico123*` (Acceso a soporte, inventario y órdenes).
- **Recepción**: `recepcion@gestix.com` / `Recepcion123*` (Acceso a recepción, clientes y facturas).
