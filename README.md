# YouTube + Spotify

Extensión para Chrome y Edge: las webs completas de YouTube y Spotify en una sola pantalla. Cuando empieza a sonar una, se pausa la otra.

## Instalar

1. Descomprime el ZIP en una carpeta que no vayas a borrar.
2. Abre `chrome://extensions` (o `edge://extensions`).
3. Activa **Modo de desarrollador**.
4. Pulsa **Cargar descomprimida** y elige la carpeta `extension`.

## Usar

- Pulsa el icono de la extensión o `Alt+Q`.
- Si no has iniciado sesión, usa los botones de las esquinas superiores (no los de dentro de cada web): se abre una pestaña normal y, al volver, se recarga.
- **YouTube / Ambos / Spotify** elige qué se ve. Arrastra la barra central para ajustar el tamaño.

## Cómo funciona

YouTube y Spotify prohíben incrustar sus webs. La extensión retira esa cabecera (y la CSP) solo en la pestaña de su propia pantalla; el resto del navegador no cambia. Si alguna de las dos webs cambia, puede dejar de funcionar.
