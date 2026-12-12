# Aniversario — Lousiana

Calendario de adviento romántico hecho en React + Vite para celebrar el primer
mes con Lousiana: 20 fotos, un texto largo y música.

## Qué incluye

- 20 puertas tipo calendario de adviento que se abren en el orden que quieras.
- Cada puerta muestra su foto desde el inicio, velada hasta que se abre.
- Modal con foto, título y dedicatoria para cada recuerdo.
- Progreso guardado en el navegador (localStorage).
- Carta larga del primer mes con acróstico del nombre, en diseño de papel y sello.
- Sección **Nuestra canción** para subir un audio; queda guardado en el
  navegador (IndexedDB) y sobrevive a recargas.
- Música ambiente: usa `public/musica.mp3` si existe; si no, genera un ambiente
  suave con Web Audio (sin archivos ni derechos de autor).
- Diseño responsive, animaciones suaves y soporte para `prefers-reduced-motion`.

## Cómo cambiar las 20 fotos

Las fotos ya están incluidas en `public/fotos/` como `01.jpg` … `20.jpg`.
Para reemplazar alguna, guarda el nuevo archivo con el mismo nombre.

También acepta `.jpeg`, `.png`, `.webp`, `.gif` y nombres sin cero (`1.jpg`).
Si falta una foto, se muestra un marco elegante con un corazón, sin romper el
diseño.

## Música

- **Nuestra canción**: al final de la carta, la sección permite subir un MP3,
  M4A, WAV u OGG. El archivo se guarda en IndexedDB y se puede cambiar o quitar.
- **Música ambiente**: coloca una canción en `public/musica.mp3` y el botón
  **Música** la reproduce en loop. Si no existe, suena el ambiente generado en
  el navegador.

## Desarrollo

```bash
npm install
npm run dev
```

## Producción

```bash
npm run build
npm run preview
```

El resultado queda en `dist/`.

## Textos

- Recuerdos y dedicatorias: `src/data/memories.js`
- Carta: `src/data/letter.js`

## Deploy en GitHub Pages

1. Sube el proyecto a `https://github.com/Ameri50/aniversario`.
2. En **Settings → Pages**, elige **GitHub Actions** como fuente.
3. Usa este workflow en `.github/workflows/deploy.yml`:

```yaml
name: Deploy
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - id: deployment
        uses: actions/deploy-pages@v4
```

La URL quedará como `https://ameri50.github.io/aniversario/`.
