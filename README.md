# YouTube / Spotify

Una sola página para alternar entre YouTube y Spotify. Al cambiar, se pausa uno y el otro sigue donde lo dejaste.

## Usar

En Windows: descomprime la carpeta y haz doble clic en `Abrir.bat`.

En Mac o Linux:

```bash
python3 -m http.server 8000
```

Abre <http://localhost:8000> y pega un enlace. No funciona abriendo `index.html` con doble clic: YouTube exige una dirección web.

## Límites

- Se añaden enlaces; no hay buscador (requeriría claves de API).
- Spotify puede reproducir solo fragmentos si no has iniciado sesión en el navegador.
- Algunos vídeos no permiten reproducirse fuera de YouTube.
- La lista se guarda solo en tu navegador.
