# Barfuss - Aplicación Web

Aplicación web moderna para Barfuss, líder en alimentación natural BARF para perros en Ecuador.

## 🚀 Tecnologías

- **Frontend**: React 18 + TypeScript + Vite
- **Estilos**: Tailwind CSS
- **Autenticación**: Firebase Authentication
- **Base de datos**: Cloud Firestore
- **Iconos**: Lucide React
- **Ruteo**: React Router DOM

## 📦 Configuración de Firebase

### 1. Crear proyecto en Firebase Console

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto llamado "barfuss-webapp"
3. Habilita Google Analytics (opcional)

### 2. Configurar Authentication

1. En el panel de Firebase, ve a **Authentication** > **Sign-in method**
2. Habilita los siguientes proveedores:
   - **Email/Password**: Habilitar
   - **Google**: Habilitar y configurar

### 3. Configurar Firestore Database

1. Ve a **Firestore Database** > **Create database**
2. Selecciona **Start in test mode** (las reglas se configurarán después)
3. Elige una ubicación (recomendado: `southamerica-east1`)

### 4. Configurar reglas de Firestore

Copia las reglas del archivo `firestore.rules` y pégalas en la pestaña **Rules** de Firestore.

### 5. Obtener configuración de Firebase

1. Ve a **Project Settings** (⚙️) > **General**
2. Scroll hacia abajo hasta **Your apps**
3. Haz clic en **</>** para crear una web app
4. Registra la app con el nombre "Barfuss Web"
5. Copia la configuración que aparecerá:

```javascript
const firebaseConfig = {
  apiKey: "tu-api-key-aqui",
  authDomain: "tu-project-id.firebaseapp.com",  
  projectId: "tu-project-id",
  storageBucket: "tu-project-id.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

### 6. Actualizar configuración local

Reemplaza los valores placeholder en `src/firebase/config.ts` con tu configuración real:

```typescript
const firebaseConfig = {
  apiKey: "TU_API_KEY_REAL",
  authDomain: "TU_AUTH_DOMAIN_REAL", 
  projectId: "TU_PROJECT_ID_REAL",
  storageBucket: "TU_STORAGE_BUCKET_REAL",
  messagingSenderId: "TU_MESSAGING_SENDER_ID_REAL",
  appId: "TU_APP_ID_REAL"
};
```

## 🗄️ Estructura de Firestore

### Colección: `usuarios`
```
usuarios/{userId}
├── email: string
├── escliente: boolean  
├── esveterinario: boolean
├── esadministrador: boolean
├── displayName: string (opcional)
├── photoURL: string (opcional)
├── createdAt: Timestamp
└── updatedAt: Timestamp
```

### Datos necesarios de tu configuración Firebase:

Para completar la configuración, necesito que me proporciones:

1. **apiKey**: Clave API de tu proyecto
2. **authDomain**: Dominio de autenticación (proyecto-id.firebaseapp.com)
3. **projectId**: ID único de tu proyecto Firebase
4. **storageBucket**: Bucket de almacenamiento (proyecto-id.appspot.com)
5. **messagingSenderId**: ID del emisor de mensajes
6. **appId**: ID único de la aplicación web

## 📱 Funcionalidades

- ✅ Autenticación con email/contraseña
- ✅ Autenticación con Google  
- ✅ Sistema de roles (cliente, veterinario, administrador)
- ✅ Carrito de compras
- ✅ Integración con WhatsApp para pedidos
- ✅ Gestión de productos
- ✅ Rutas protegidas por roles
- ✅ Diseño responsive
- ✅ Persistencia de sesión

## 🎨 Paleta de Colores

- **Verde principal**: `#16a34a` (green-600)
- **Verde oscuro**: `#15803d` (green-700)  
- **Verde claro**: `#dcfce7` (green-100)
- **Amarillo acento**: `#eab308` (yellow-500)
- **Grises**: `#f9fafb` (gray-50) a `#111827` (gray-900)

## 🚦 Estados de Desarrollo

- [x] Configuración inicial
- [x] Sistema de autenticación
- [x] Interfaz de usuario
- [x] Funcionalidad de carrito
- [x] Integración WhatsApp
- [ ] Configuración Firebase (pendiente datos)
- [ ] Deploy a producción

## 📞 Contacto

WhatsApp: +593 99 796 1476

---

## 🚀 Instrucciones para Hosting

### Para que las imágenes funcionen correctamente en tu hosting:

#### Si usas **PHP**:
1. Sube el archivo `public/api/upload-image.php` a tu servidor
2. Asegúrate que la carpeta `public/images/products/` tenga permisos de escritura (755)
3. Las imágenes se guardarán físicamente en el servidor

#### Si usas **Node.js**:
1. Instala multer: `npm install multer`
2. Sube el archivo `public/api/upload-image.js` a tu servidor
3. Configura el endpoint en tu servidor Express

#### **Estructura de archivos en hosting:**
```
public/
├── api/
│   └── upload-image.php (o .js)
└── images/
    └── products/
        ├── product_123_imagen1.jpg
        └── product_456_imagen2.png
```

### ✅ **Resultado final:**
- **Administrador:** Sube imágenes → Se guardan en `/public/images/products/`
- **Clientes:** Ven productos → Imágenes se cargan desde `/images/products/`
- **Todos los usuarios** verán las mismas imágenes correctamente

### 🔄 **Migración de localStorage a hosting:**
Si ya tienes productos con imágenes en localStorage, necesitarás:
1. Extraer las imágenes de localStorage
2. Subirlas manualmente al servidor
3. Actualizar las rutas en la base de datos