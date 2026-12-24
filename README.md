# YouTube + Spotify

YouTube y Spotify en una sola pantalla. Cuando empieza a sonar uno, se pausa el otro.

| Versión | Carpeta | Qué hace |
|---|---|---|
| Windows (`.exe`) | `windows/` | Las dos webs completas lado a lado, en una ventana propia |
| Android (APK) | `android/` | Abre las dos apps oficiales en pantalla dividida |
| Chrome / Edge | `extension/` | Lo mismo que Windows, dentro del navegador |

## Windows

Un solo archivo, sin instalación. Usa WebView2, que ya viene con Windows 11 y con Windows 10 actualizado. La sesión se guarda en `%LocalAppData%\YouTubeSpotify`.

Compilar: `dotnet build windows -c Release` → `windows/bin/Release/net48/YouTubeSpotify.exe`

## Android

Android 8 o superior, con las apps de YouTube y Spotify instaladas. La pantalla dividida automática depende del móvil (normalmente Android 12L o superior); si no se puede, la app explica cómo hacerlo a mano.

Usa las apps oficiales porque Google no permite iniciar sesión en webs incrustadas en otras apps de Android y el reproductor web de Spotify no es fiable en el móvil.

Compilar: `ANDROID_HOME=… android/build.sh` → `android/build/YouTubeSpotify.apk`. La clave de firma se genera la primera vez; para instalar una versión nueva encima de otra hay que usar la misma.

## Chrome / Edge

1. Abre `chrome://extensions` (o `edge://extensions`) y activa **Modo de desarrollador**.
2. Pulsa **Cargar descomprimida** y elige la carpeta `extension`.
3. Pulsa el icono o `Alt+Q`. Para iniciar sesión, usa los botones de las esquinas superiores.

La extensión retira la cabecera que impide incrustar las webs (y la CSP) solo en la pestaña de su propia pantalla.
