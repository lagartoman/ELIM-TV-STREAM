# Manual V1 del Sistema Elim TV Stream

Bienvenido al manual oficial de la plataforma de transmisión y gestión "Elim TV Stream". Este documento detalla todas las funciones disponibles tanto para los usuarios generales (miembros/espectadores) como para los administradores del sistema.

---


## 1. Interfaz del Usuario (Espectador)

La plataforma está diseñada para ser intuitiva y fácil de usar desde computadoras, tablets y teléfonos móviles.

### 1.1. Transmisión en Vivo (TV)
*   **Reproductor Principal:** Al ingresar, verás la señal principal en vivo.
*   **Controles de Video:** 
    *   **Pantalla Completa:** Puedes presionar el ícono en el reproductor o la tecla `F`.
    *   **Picture-in-Picture (PiP):** Presiona `P` o `I` para mantener el video flotando mientras usas otras apps.
    *   **Volumen:** Ajusta con el ratón o usa las `Flechas Arriba/Abajo`. Presiona `M` para silenciar.
*   **Modo "Solo Audio":** Si estás en la calle o con datos móviles limitados, pasa el ratón por el video y haz clic en el ícono de **Auriculares** (esquina superior derecha). Esto apagará el video pero mantendrá el audio sin interrupciones.
*   **Transmitir a TV:** Si usas un dispositivo compatible, verás el ícono de **AirPlay** o **Chromecast** para enviar la señal a tu Smart TV.

### 1.2. Archivo de Prédicas (VOD)
*   En el menú principal, haz clic en **Prédicas**.
*   Aquí encontrarás una galería con las grabaciones de los mensajes anteriores tomados directamente desde YouTube. Puedes reproducirlos sin salir de la página.

### 1.3. Peticiones de Oración
*   **Botón Flotante:** En la esquina inferior derecha siempre verás un botón con un ícono de manos/corazón.
*   Al hacer clic, si has iniciado sesión, podrás escribir y enviar tu petición de oración. Esta se enviará de forma confidencial al equipo pastoral.

### 1.4. Programación y Donaciones
*   **Programación:** Consulta los horarios de los próximos programas y eventos de la iglesia.
*   **Donaciones:** Un área segura para realizar aportes voluntarios (conectada vía Stripe).

### 1.5. Tema Claro / Oscuro
*   En la barra superior (o menú lateral), haz clic en el ícono del **Sol / Luna** para cambiar los colores de la aplicación y proteger tu vista.

---

## 2. Panel de Administración (Equipo Pastoral / IT)

Solo los usuarios con rol de `admin` pueden ver la pestaña **Administración**.

### 2.1. Gestión de Canales
*   **Añadir/Editar:** Ingresa el nombre del canal y la URL de la transmisión (formato `.m3u8`).
*   **Botón "En Vivo":** Activa este interruptor cuando inicie una transmisión. Esto habilitará el indicador visual rojo para todos los espectadores.

### 2.2. Archivo de Prédicas (VOD)
*   Para añadir un nuevo video grabado, haz clic en **Nuevo Video**.
*   Solo necesitas ingresar el **Título** y el **ID de YouTube** (ej. si el link es `youtube.com/watch?v=dQw4w9WgXcQ`, el ID es `dQw4w9WgXcQ`).

### 2.3. Moderación de Peticiones de Oración
*   Revisa todas las peticiones enviadas por la congregación.
*   **Estados:** Cambia el estado de cada petición a: `Pendiente`, `Orando` o `Contestada`.
*   Puedes eliminar peticiones antiguas o inapropiadas.

### 2.4. Configuraciones Generales
*   **Personalización:** Cambia el **Título de la Aplicación** y la **URL del Logo** que aparece en el menú superior.
*   **Integraciones (API Keys):** Aquí puedes pegar de forma segura:
    *   Tu clave de **Stripe** para procesar los pagos/donaciones.
    *   Tu clave de **Google Sheets** y el ID del documento para automatizar la tabla de programación.

### 2.5. Configuración de Google Sheets (Programación)
Para automatizar la tabla de programación leyendo datos desde Google Sheets, sigue estos pasos:

**1. Obtener la Google Sheets API Key:**
*   Ve a [Google Cloud Console](https://console.cloud.google.com/).
*   Crea un nuevo proyecto o selecciona uno existente.
*   Ve a **API y servicios > Biblioteca**, busca **Google Sheets API** y haz clic en **Habilitar**.
*   Ve a **API y servicios > Credenciales**, haz clic en **Crear credenciales** y selecciona **Clave de API**.
*   Copia la clave generada y pégala en el panel de administración de Elim TV Stream en el campo **Google Sheets API Key**.

**2. Obtener el Spreadsheet ID:**
*   Abre tu documento de Google Sheets en el navegador.
*   Asegúrate de que el documento sea público (haz clic en **Compartir** y selecciona "Cualquier persona con el enlace puede leer").
*   Copia el ID que se encuentra en la URL del documento. Es el código largo que está entre `/d/` y `/edit`.
    *   *Ejemplo URL:* `https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit`
    *   *El Spreadsheet ID es:* `1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms`
*   Pega este ID en el panel de administración en el campo **Spreadsheet ID**.

### 2.6. Generador de Player (Iframe)
*   Si la iglesia tiene otra página web (ej. un blog de WordPress), puedes copiar el código de esta sección para incrustar **solo el reproductor de video** en esa página externa.

### 2.7. Usuarios y Permisos
*   Visualiza la lista de personas registradas en la plataforma y verifica sus niveles de acceso.
*   **Crear nuevo usuario (Administradores):** Puedes crear un nuevo usuario desde este panel asignándole un correo y una contraseña (mínimo 6 caracteres).

### 2.8. Estadísticas y Rendimiento
*   **Métricas en Tiempo Real:** Visualiza las vistas totales y las donaciones recibidas filtradas por Hoy, Semana, Mes o Año.
*   **Seguimiento Geográfico (IP):** El sistema detecta automáticamente, de forma anónima, la dirección IP pública del usuario mediante un servicio gratuito, identificando su país de origen.
*   **Top Países de Origen:** El panel muestra un listado clasificado con los países que más visualizan la transmisión, ideal para entender el alcance global del ministerio.

---

## 3. Configuración Inicial e Implementación en Firebase

Antes de desplegar (subir) la aplicación a Firebase para producción, es necesario configurar las credenciales correctas en el archivo `firebase-applet-config.json`.

### 3.1. Archivo `firebase-applet-config.json`
Debes asegurarte de que este archivo en la raíz del proyecto contenga tus credenciales exactas de Firebase. Los datos requeridos son:

```json
{
  "apiKey": "TU_API_KEY",
  "authDomain": "tu-proyecto.firebaseapp.com",
  "projectId": "tu-proyecto",
  "storageBucket": "tu-proyecto.firebasestorage.app",
  "messagingSenderId": "TU_SENDER_ID",
  "appId": "TU_APP_ID",
  "measurementId": "TU_MEASUREMENT_ID",
  "firestoreDatabaseId": "(default)"
}
```
*Sustituye estos valores con los que te proporciona Firebase en la configuración de tu proyecto web.*

### 3.2. Creación del Primer Usuario (Administrador)
La forma principal y más segura para crear el **primer usuario administrador** de la plataforma es hacerlo directamente desde la consola de Firebase:

1. Ve a la [Consola de Firebase](https://console.firebase.google.com/).
2. Selecciona tu proyecto (ej. `elim-tv-stream`).
3. Ve a **Authentication** (Autenticación) en el menú lateral izquierdo.
4. En la pestaña **Users** (Usuarios), haz clic en el botón **Add user** (Añadir usuario).
5. Ingresa el **Correo electrónico** y la **Contraseña** del administrador.
6. Haz clic en **Añadir usuario**.

Una vez creado el usuario en Firebase Authentication, para que tenga permisos completos de administración, asegúrate de que el código lo reconozca o actualiza su rol a `admin` en la base de datos Firestore (colección `users`).

## 4. Convertir el Sistema a App Móvil (Android e iOS)

Esta plataforma web es 100% responsiva (Progressive Web App - PWA), lo que significa que puedes convertirla fácilmente en aplicaciones móviles nativas para publicarlas en la Google Play Store o en la Apple App Store. Tienes un par de métodos para lograr esto:

### Opción 1: Empaquetadores Web (Capacitor / Cordova)
La opción más rápida y recomendada si no se quiere reprogramar la interfaz, es usar herramientas que empaqueten tu sitio web dentro de una app móvil:
1. Asegúrate de que la aplicación web esté desplegada en producción.
2. Usa herramientas como **Capacitor** (de Ionic) para "envolver" la PWA. Capacitor tomará tu código web o URL y construirá el `.apk` / `.aab` para Android y el proyecto de Xcode para iOS.
3. Servicios online de pago único como **GoNative**, **WebViewGold** o creadores PWA to APK te permiten ingresar la URL de tu página y te entregan la app móvil lista para las tiendas, a menudo con notificaciones push básicas integradas.

### Opción 2: App Nativa (React Native / Flutter)
Si requieres características muy avanzadas o interfaces totalmente distintas a la web:
1. Debido a que tu base de datos, almacenamiento y backend están en **Firebase**, puedes conectar proyectos de React Native, Flutter o código nativo directamente a la misma base de datos.
2. En la **Consola de Firebase** haz clic en "Añadir Aplicación" y elige Android o iOS.
3. Descarga los archivos de configuración (`google-services.json` para Android o `GoogleService-Info.plist` para iOS) y colócalos en tu proyecto móvil.
4. Desde la app nativa podrás suscribirte y leer las mismas colecciones (`grid`, `channels`, `vod`, `users`) que administras cómodamente desde el panel web.

### Proceso Detallado: PWA-to-APK (Android) e IPA (iOS)
Dado que el sistema web ya está configurado como una PWA (con `manifest.json`, Service Worker y meta etiquetas), el proceso de llevarlo a las tiendas de aplicaciones no requiere reprogramar la aplicación. 

La herramienta oficial y gratuita recomendada para hacer esto es **PWABuilder** (apoyada por Microsoft y Google). Aquí tienes los pasos exactos:

#### 1. Generar la App para Android (Google Play Store)
1. **Publicar la web:** Asegúrate de que el proyecto esté desplegado en una URL pública permanente (con HTTPS).
2. **Usar PWABuilder:** Ingresa a [pwabuilder.com](https://www.pwabuilder.com/) y coloca la URL de tu aplicación web.
3. **Validación:** El sistema analizará tu web y verificará que el "Manifest" y "Service Worker" (que ya agregamos en el código) estén correctos y arrojen verde.
4. **Empaquetado (TWA):** Haz clic en "Package for Android". PWABuilder envolverá tu PWA utilizando una tecnología oficial de Google llamada *Trusted Web Activity* (TWA), lo que hace que corra a la velocidad nativa del dispositivo.
5. **Firma y Archivos:** Te pedirá generar una clave de firma. 
6. **Descarga:** Obtendrás un archivo `.aab` (Android App Bundle). Este archivo `.aab` es el formato oficial requerido que debes subir a tu cuenta de desarrollador en **Google Play Console**.

#### 2. Generar la App para iOS (Apple App Store)
El proceso para Apple (generar el archivo `.ipa` o subir a la tienda) requiere una Mac y una cuenta de desarrollador de Apple ($99/año), pero sigue el mismo principio:
1. En el mismo portal de [pwabuilder.com](https://www.pwabuilder.com/), al finalizar la validación de tu URL, elige "Package for iOS".
2. PWABuilder te generará y descargará un proyecto fuente de **Xcode** que envuelve tu PWA de manera nativa.
3. Descarga el archivo ZIP y ábrelo en una Mac que tenga el programa Xcode instalado.
4. Dentro de Xcode, conecta tu cuenta de Apple Developer y firma el proyecto.
5. Ve al menú *Product > Archive*, y luego selecciona **Distribute App** para subirlo directamente a App Store Connect. (Allí los servidores de Apple procesan el `.ipa`).

*Nota sobre Apple:* Apple es estricto revisando aplicaciones web (PWA wrappers). Para asegurar la aprobación en la App Store, la aplicación no debe parecer una página de internet, no debe tener barras del navegador de safari y debe cargar aunque no haya internet. (Todas estas configuraciones visuales y de caché ya se las he incorporado al sistema actual para que pase las revisiones sin problema).
