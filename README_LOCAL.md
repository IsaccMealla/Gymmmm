# Body Solid Elite - Guía Rápida de Despliegue Local (Vite/React + Django REST Framework)

Estructura de despliegue optimizada para la ejecución de Body Solid en entornos locales (Windows, macOS, Linux).

---

## 📂 Estructura Recomendada del Proyecto

```text
body-solid-ecosystem/
├── backend/                  # Servidor de Producción Backend (Django)
│   ├── manage.py
│   ├── requirements.txt
│   └── core/                 # Configuración principal
├── frontend/                 # Interfaz de Usuario UI/UX (React + Vite)
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
└── README.md
```

---

## 🐍 1. Despliegue del Backend (Django REST)

Siga estos comandos para configurar el entorno virtual de Python, cargar dependencias, realizar migraciones y arrancar el servidor:

```bash
# Navegar a la carpeta backend
cd backend

# Crear entorno virtual de Python (Recomendado versión v3.10 o v3.11/v3.12)
python -m venv venv

# Activar el entorno virtual
# En Windows:
venv\Scripts\activate
# En macOS/Linux:
source venv/bin/activate

# Actualizar el gestor de paquetes pip
pip install --upgrade pip

# Instalar dependencias requeridas para producción (2026 stable status)
pip install -r requirements.txt

# Ejecutar las migraciones de Base de Datos SQLite (por defecto) o PostgreSQL
python manage.py migrate

# Crear un superusuario administrador para Carlos Admin
# (Siga las instrucciones en la consola para definir la contraseña)
python manage.py createsuperuser

# Arrancar el servidor en el puerto local 8000
python manage.py runserver 0.0.0.0:8000
```

---

## ⚡ 2. Despliegue del Frontend (React + Vite)

Asegúrese de tener **Node.js (versión 18 o superior)** instalado en su estación de trabajo local:

```bash
# Navegar a la carpeta frontend
cd ../frontend

# Instalar los paquetes y dependencias de NPM
npm install

# Encender el servidor local de desarrollo con HMR
npm run dev -- --host 0.0.0.0
```

El panel estará disponible en su navegador en la dirección: **`http://localhost:3000`** (con redirección inteligente local de proxy `/api` al backend en el puerto `8000`).

---

## 🛡️ 3. Configuración de Redirección API (Vite Config Local Proxy)

Para que el frontend de Vite redirija de forma transparente los endpoints de simulación local al puerto de Django, asegúrese de que su archivo `vite.config.ts` configure el proxy de la siguiente forma:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
```
