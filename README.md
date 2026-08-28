# 📺 Plataforma de Streaming en Vivo (Elim TV Stream)

Una moderna y completa plataforma de transmisión de video, video bajo demanda (VOD) y gestión interactiva con la comunidad, diseñada específicamente para iglesias y ministerios. Construida con React, TypeScript, Tailwind CSS y Firebase.

## ✨ Características Principales

*   **🎬 Reproductor de Video en Vivo Avanzado:**
    *   Soporte para enlaces `.m3u8` (HLS.js).
    *   **Atajos de teclado:** (F) Pantalla completa, (M) Silenciar, (P/I) Picture-in-Picture, (Flechas) Volumen.
    *   **Modo Solo Audio:** Ahorra datos móviles para usuarios en tránsito.
    *   **Soporte AirPlay:** Transmite a dispositivos Apple compatibles.
*   **📚 Archivo de Prédicas (VOD):** Galería interactiva con videos de YouTube incrustados.
*   **📅 Programación en Tiempo Real:** Visualización de programas actuales y próximos.
*   **🙏 Peticiones de Oración:** Botón flotante accesible desde cualquier lugar para enviar peticiones en tiempo real al equipo pastoral.
*   **💖 Sistema de Donaciones:** Formulario interactivo preparado para la integración con pasarelas de pago (Stripe).
*   **⚙️ Panel de Administración Completo:**
    *   Gestión de canales en vivo y estado (On/Off).
    *   Gestión de galería VOD.
    *   Moderación y seguimiento de Peticiones de Oración.
    *   Gestión de usuarios y directrices de roles.
    *   Gestión de configuraciones (Nombre de la app, Logo, API Keys).
    *   Generador de Iframe para exportar el reproductor a sitios externos.
    *   Estadísticas detalladas y rendimiento (Top Países de Origen detectados por IP).
*   **🌗 Modos Claro / Oscuro:** Integración nativa adaptable al sistema del usuario.

---

## 🛠 Tecnologías Utilizadas

*   **Frontend:** React 19, TypeScript, Vite.
*   **Estilos y Componentes:** Tailwind CSS v4, shadcn/ui, Radix UI, Lucide React (Íconos).
*   **Video:** Hls.js, HTML5 Video.
*   **Backend / Base de Datos:** Firebase (Firestore), Firebase Authentication.
*   **Gráficos:** Recharts.

---

## 🚀 Guía de Configuración e Instalación Local

### 1. Requisitos Previos
*   [Node.js](https://nodejs.org/es/) (Versión 18+).
*   Una cuenta de [Firebase](https://firebase.google.com/).

### 2. Clonar el Proyecto
```bash
git clone <tu-repositorio>
cd <nombre-del-proyecto>
npm install
```

### 3. Configuración de Firebase
1. Crea un proyecto en la consola de Firebase.
2. Habilita **Authentication** (Proveedor: Google).
3. Habilita **Firestore Database** (Crea la base de datos).
4. Despliega las reglas de seguridad. Copia el contenido del archivo `firestore.rules` provisto en este proyecto y pégalo en la pestaña "Reglas" de Firestore en tu consola de Firebase.
5. **Copia tus variables de entorno**. El sistema está diseñado para instalarse en cualquier proyecto mediante variables `.env`.
   - Crea un archivo `.env` en la raíz (puedes basarte en el archivo `.env.example` provisto).
   - Ingresa tus credenciales web de Firebase:
```env
VITE_FIREBASE_API_KEY="TU_API_KEY"
VITE_FIREBASE_AUTH_DOMAIN="tu-proyecto.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="tu-proyecto"
VITE_FIREBASE_STORAGE_BUCKET="tu-proyecto.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="TU_SENDER_ID"
VITE_FIREBASE_APP_ID="TU_APP_ID"
VITE_FIREBASE_MEASUREMENT_ID="TU_MEASUREMENT_ID"
VITE_FIREBASE_DATABASE_ID="(default)"
```

### 4. Compilar y Ejecutar Localmente
Para iniciar el servidor de desarrollo en tu computadora:
```bash
npm run dev
```

Para crear una versión de producción:
```bash
npm run build
```

---

## 🌐 Configuración en un Servidor (Producción)

Si deseas subir esta aplicación a la web de manera gratuita y eficiente, la recomendación es usar **Firebase Hosting** o plataformas como **Vercel** o **Netlify**.

### Despliegue en Firebase Hosting (Recomendado)

A continuación, los pasos detallados para publicar tu proyecto en Firebase desde **Windows** y **Mac**:

#### 1. Instalar Node.js (Si no lo tienes)
- Descarga e instala [Node.js](https://nodejs.org/) (versión LTS).
- En Mac, alternativamente puedes instalarlo usando Homebrew: `brew install node`

#### 2. Instalar las Herramientas de Firebase (Firebase CLI)
Abre tu terminal (Símbolo del Sistema / PowerShell en Windows, o Terminal en Mac) y ejecuta:
```bash
npm install -g firebase-tools
```
*(Si en Mac te da error de permisos, usa `sudo npm install -g firebase-tools`)*

#### 3. Iniciar Sesión en Firebase
Ejecuta el siguiente comando. Se abrirá una ventana en tu navegador web para que inicies sesión con tu cuenta de Google:
```bash
firebase login
```

#### 4. Preparar la carpeta del proyecto
Si aún no has descargado o clonado el proyecto, crea una carpeta y entra en ella:
**En Windows o Mac:**
```bash
mkdir elim-tv-stream
cd elim-tv-stream
```
*(Una vez dentro, asegúrate de tener allí todos los archivos del código fuente y ejecuta `npm install` para descargar las dependencias).*

#### 5. Inicializar el Proyecto de Firebase
En la misma terminal, dentro de la carpeta de tu proyecto, ejecuta:
```bash
firebase init hosting
```
Sigue las instrucciones en pantalla:
- **What do you want to do?**: Selecciona `Hosting: Configure files for Firebase Hosting...` (usa la barra espaciadora para marcar y Enter para aceptar).
- **Project Setup**: Elige `Use an existing project` y selecciona tu proyecto de Firebase.
- **What do you want to use as your public directory?**: Escribe **`dist`** y presiona Enter.
- **Configure as a single-page app (rewrite all urls to /index.html)?**: Escribe **`y`** (Yes) y presiona Enter.
- **Set up automatic builds and deploys with GitHub?**: Escribe **`n`** (No).
- **File dist/index.html already exists. Overwrite?** (Si aparece): Escribe **`n`** (No).

#### 6. Construir la Aplicación
Antes de subir tu página, debes compilarla (empaquetarla) para producción ejecutando:
```bash
npm run build
```
*(Esto creará la carpeta `dist` con los archivos listos para publicarse).*

#### 7. Desplegar (Subir a Firebase)
Finalmente, ejecuta este comando para subir tu plataforma al servidor:
```bash
firebase deploy --only hosting
```
¡Listo! Al terminar, la terminal te dará el **Hosting URL** (enlace web) donde tu aplicación ya estará visible en línea.


---

## 🔑 Gestión y Añadido de APIs (Stripe, Google Sheets)

El sistema ha sido diseñado para administrar las claves de API (API Keys) de manera cómoda **directamente desde la Interfaz Gráfica (El Panel de Administración)**, por lo que no necesitas tocar código cada vez que quieras modificarlas.

### Pasos para añadir claves:
1. Inicia sesión en la plataforma con una cuenta de **Administrador**.
2. Ve al apartado **"Administración"** en el menú izquierdo.
3. Despliega la pestaña **"Integraciones (API Keys)"**.
4. Allí podrás ingresar:
   *   **Stripe**: Pega tu Clave Pública de Stripe para procesar pagos y donaciones.
   *   **Google Sheets**: Coloca tu Google Sheets API Key y el ID del Documento (Spreadsheet ID) para sincronizar tu programación de TV / Horarios directamente desde un excel en línea.
5. Haz clic en **"Guardar Integraciones"**.

*(Nota: En código, estas claves se consultarán desde Firestore en la colección `settings / integrations` del lado del cliente/servidor al momento de realizar la conexión).*

---
**Desarrollado con ❤️ y Excelencia.**
