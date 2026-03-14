# BlogReal - Plataforma de Blog en Tiempo Real

BlogReal es una plataforma de blogging moderna y dinámica que permite la creación de contenido con un editor enriquecido y la interacción entre usuarios mediante comentarios en tiempo real.

## 🚀 Características

- **Autenticación Completa:** Registro e inicio de sesión con JWT y roles de usuario (Lector, Autor, Editor).
- **Editor Enriquecido (TipTap):** Soporte para negrita, cursiva, títulos, listas, citas y enlaces.
- **Gestión de Imágenes:** Subida de imágenes a Cloudinary integrada directamente en el editor y para portadas.
- **Comentarios en Tiempo Real:** Comunicación bidireccional mediante Socket.io; los comentarios aparecen instantáneamente para todos los usuarios.
- **Diseño Premium:** Interfaz responsive construida con React y Tailwind CSS, utilizando tipografías modernas.
- **Base de Datos Relacional:** Gestión robusta de datos con PostgreSQL.

## 🛠️ Tecnologías

- **Frontend:** React (Vite), TypeScript, Tailwind CSS, TipTap, Socket.io-client, Axios.
- **Backend:** Node.js, Express, TypeScript, PostgreSQL, Socket.io, JWT, Multer, Cloudinary.
- **Infraestructura:** Docker (PostgreSQL).

## 📋 Requisitos Previos

Asegúrate de tener instalado:
- [Node.js](https://nodejs.org/) (v16+)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (para la base de datos)
- Una cuenta de [Cloudinary](https://cloudinary.com/) (para el almacenamiento de imágenes)

## 🔧 Configuración e Instalación

### 1. Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd blogProject
```

### 2. Configuración del Backend
Entra en la carpeta del backend e instala las dependencias:
```bash
cd backend
npm install
```

Crea un archivo `.env` en la carpeta `backend/` basado en los siguientes parámetros:
```env
PORT=5000
DATABASE_URL=postgres://blog_user:blog_password@localhost:5445/blog_db
JWT_SECRET=tu_clave_secreta_jwt
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### 3. Configuración del Frontend
Entra en la carpeta del frontend e instala las dependencias:
```bash
cd ../frontend
npm install
```

Crea un archivo `.env` en la carpeta `frontend/`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## 🚀 Ejecución del Proyecto

### Paso 1: Levantar la Base de Datos
Asegúrate de tener Docker abierto y ejecuta en la raíz del proyecto:
```bash
docker-compose up -d
```

### Paso 2: Inicializar la Base de Datos
Para crear las tablas y triggers necesarios:
```bash
cd backend
npx ts-node src/initDb.ts
```

### Paso 3: Iniciar el Backend
```bash
npm run dev
```

### Paso 4: Iniciar el Frontend
En una nueva terminal:
```bash
cd frontend
npm run dev
```

El proyecto estará disponible en `http://localhost:5173`.


## 📄 Licencia

Este proyecto está bajo la Licencia MIT.
