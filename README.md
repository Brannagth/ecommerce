# Ecommerce Project

Este es un proyecto de **ecommerce simple** desarrollado para demostrar el uso de un stack completo **frontend + backend + base de datos**.

La idea es mostrar cómo construir una tienda básica con gestión de productos, carrito de compras y panel de administración.

A continuación se explica de qué se compone el proyecto y los pasos necesarios para ejecutarlo en **localhost**.

---

# Stack

Frontend: React 18 + Vite  
Backend: Node.js + Express  
Database: MySQL 8  
Auth: JWT (expira en 8h)  
Dev environment: XAMPP  

---

## structure

```
peakgear/
├── backend/
│   ├── src/
│   │   ├── index.js              
│   │   ├── db.js                 
│   │   ├── initDB.js             
│   │   ├── routes/
│   │   │   ├── auth.js           
│   │   │   ├── products.js       
│   │   │   └── orders.js         
│   │   └── middleware/
│   │       ├── auth.js           
│   │       └── upload.js         
│   ├── uploads/                  
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── images/
    │       ├── logo-white.png
    │       ├── hero-bg.jpg
    │       ├── hero-figure.png
    │       └── icons/
    │           ├── icon-shipping.png
    │           ├── icon-quality.png
    │           ├── icon-sizes.png
    │           ├── icon-secure.png
    │           ├── icon-mountain.png
    │           ├── icon-upload.png
    │           └── icon-product.png
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx / .css
    │   │   ├── ProductCard.jsx / .css
    │   │   ├── Footer.jsx / .css
    │   │   └── Toast.jsx / .css
    │   ├── pages/
    │   │   ├── Home.jsx / .css
    │   │   ├── Shop.jsx / .css
    │   │   ├── Cart.jsx / .css
    │   │   ├── About.jsx / .css
    │   │   └── Admin.jsx / .css
    │   ├── services/
    │   │   ├── api.js
    │   │   └── CartContext.jsx
    │   ├── styles/global.css
    │   └── App.jsx
    ├── vite.config.js
    └── package.json
```

---

# Setup

## 1. Base de datos

Primero debes iniciar **MySQL desde XAMPP**.

Abre el panel de control de XAMPP y asegúrate de iniciar:

- Apache
- MySQL

Luego crea la base de datos.

```sql
CREATE DATABASE peakgear_db;
En la carpeta backend encontrarás un archivo schema.sql con un ejemplo de estructura para crear las tablas iniciales.

Puedes usarlo para iniciar el proyecto rápidamente.


### 2. Backend

```bash
Instalar dependencias:
cd backend
npm install
``

Luego configura el archivo:
backend/.env```


Ejemplo:
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=peakgear_db

PORT=3001

JWT_SECRET=change_this_to_something_secure

ADMIN_EMAIL=admin@peakgear.com
ADMIN_PASSWORD=Admin123!

Si usas otro usuario de MySQL o contraseña, recuerda cambiar estos datos en el .env.

```bash
Iniciar el servidor: npm run dev
```
El backend correrá en: `http://localhost:3001`

### 3. Frontend

```bash

Instalar dependencias:
cd frontend
npm install

Iniciar el proyecto:
npm run dev
```

La aplicación abrirá en: `http://localhost:5173`. 
Las peticiones /api del frontend se redirigen automáticamente al backend en:`http://localhost:3001`

## 4. Acceso al panel administrador

Si no cambiaste las credenciales en el archivo .env, puedes usar las siguientes:

Usuario:
```admin@tienda.com```

Contraseña:
```Admin123!```
---


## El panel administrador permite:

Crear productos
Subir imágenes
Eliminar productos
Gestionar pedidos
Notas

Este proyecto está pensado como ejemplo educativo / portafolio, no como una tienda lista para producción.