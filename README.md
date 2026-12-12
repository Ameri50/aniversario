# Aniversario — Lousiana Angheli Inga Santana

Calendario de adviento romántico hecho en React + Vite para celebrar el primer
mes con Lousiana Angheli Inga Santana: 20 fotos, un texto largo y música.

## Qué incluye

- 20 puertas tipo calendario de adviento que se abren en el orden que quieras.
- Cada puerta muestra su foto desde el inicio, velada hasta que se abre.
- Modal con foto, título y dedicatoria para cada recuerdo.
- Progreso guardado en el navegador (localStorage).
- Carta larga del primer mes con acróstico del nombre, en diseño de papel y sello.
- “Vuelve”, de Anuel AA, como música de la página: arranca con el primer toque,
  suena en bucle en todas las secciones y se pausa desde el botón **Música**.
- Sección **Nuestra canción** para subir otro audio; queda guardado en el
  navegador (IndexedDB), reemplaza a la original y sobrevive a recargas.
- Diseño responsive, animaciones suaves y soporte para `prefers-reduced-motion`.

## Cómo cambiar las 20 fotos

Las fotos ya están incluidas en `public/fotos/` como `01.jpg` … `20.jpg`.
Para reemplazar alguna, guarda el nuevo archivo con el mismo nombre.

También acepta `.jpeg`, `.png`, `.webp`, `.gif` y nombres sin cero (`1.jpg`).
Si falta una foto, se muestra un marco elegante con un corazón, sin romper el
diseño.

## Música

- La canción por defecto es `public/musica.mp3` (“Vuelve”, de Anuel AA). Se
  reproduce en bucle en toda la página y arranca en el primer toque o clic
  (los navegadores no permiten audio automático sin interacción). El botón
  **Música**, fijo arriba a la derecha, pausa y reanuda.
- **Nuestra canción**: al final de la carta, la sección permite subir un MP3,
  M4A, WAV u OGG. El archivo se guarda en IndexedDB, reemplaza a la canción por
  defecto y se puede cambiar o quitar.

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
