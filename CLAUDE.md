# Coliss

Simulador de perfil de Instagram para propuestas de marketing. Sin backend — todo el perfil viaja como JSON codificado en base64 en el hash de la URL.

## Stack

- **SvelteKit** (Svelte 5, runes mode, TypeScript)
- **Tailwind CSS v4**
- **svelte-dnd-action** — drag & drop en la grilla de posts
- Sin base de datos, sin storage externo

## Cómo funciona

1. `/` — editor: forma los datos del perfil, agrega posts/highlights con URLs externas, arrastra para reordenar
2. "Generar link" → codifica todo el perfil como JSON → base64 → `/view#[base64]`
3. `/view` — vista pública: decodifica el hash y renderiza el perfil (solo lectura)

No hay autenticación ni servidor. El link tiene todo el contenido adentro.

## Estructura

```
src/
  lib/
    types.ts             # Post, Highlight, Profile + encodeProfile / decodeProfile
    components/
      ProfileHeader.svelte    # foto, nombre, bio, stats
      HighlightStories.svelte # fila horizontal de highlights
      PostGrid.svelte         # grilla 3x3 con drag & drop
      PostCard.svelte         # celda individual (imagen/video/carrusel)
      PostModal.svelte        # modal al clickear post
  routes/
    +page.svelte         # editor (tab Editor / Vista previa)
    view/
      +page.svelte       # vista pública para stakeholders
```

## Tipos de media

| Tipo | Descripción |
|------|-------------|
| `image` | URL de imagen |
| `video` | URL de video (.mp4 recomendado) |
| `carousel` | Múltiples URLs, una por línea |

## Dev

```bash
npm run dev
```

Sin variables de entorno requeridas.

## Deploy

Cualquier plataforma estática (Vercel, Netlify, Cloudflare Pages). Sin env vars.

## Limitaciones del link

El link crece con el tamaño del perfil (URLs largas de imágenes + caption). Para perfiles grandes o con muchos posts, preferir URLs cortas de CDN.
