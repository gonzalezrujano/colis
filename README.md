<div align="center">

# 📸 Coliss 

**Simulador de perfil de Instagram para propuestas de marketing**

Crea un perfil de Instagram falso, completamente personalizable, y compártelo con un solo link — sin servidores, sin bases de datos, sin complicaciones.

https://colis.vercel.app/

</div>

---

<img width="1398" height="841" alt="Screenshot 2026-07-07 at 1 50 41 PM" src="https://github.com/user-attachments/assets/6826e6db-6eb8-441d-980b-8b70015a30d9" />


## ✨ ¿Qué es esto?

¿Alguna vez tuviste que presentarle a un cliente cómo quedaría su feed de Instagram *antes* de publicar nada? Coliss resuelve eso.

Completás el perfil en el editor, cargás imágenes/videos desde URLs, reordenás los posts arrastrando, y el sistema genera un **link único** que podés enviarle al cliente. El cliente abre el link y ve un perfil de Instagram con toda la pinta — sin que exista ningún servidor de por medio.

El truco: todo el perfil viaja codificado como `base64` en el hash de la URL (`/view#[datos]`). Sin backend. Sin storage. Sin misterio.

---

## 🎬 ¿Cómo funciona?

```
Editor (/):
  Completás datos → Agregás posts/highlights → Reordenás con drag & drop
                            ↓
              "Generar Link" convierte todo a JSON → base64

Vista pública (/view#base64):
  Se decodifica el hash → se renderiza el perfil (solo lectura)
```

El link resultante contiene **toda la información** del perfil. Compartible por WhatsApp, mail, Slack, o lo que uses.

## 🚀 Correr localmente

Necesitás **Node.js 18+**.

```bash
# 1. Clonar el repo
git clone https://github.com/gonzalezrujano/colis.git
cd colis

# 2. Instalar dependencias
npm install

# 3. Levantar el servidor de desarrollo
npm run dev
```

Abrí `http://localhost:5173` y listo.

---

## 📦 Build para producción

```bash
npm run build
npm run preview   # previsualizar el build localmente
```

## 📁 Estructura del proyecto

```
src/
├── lib/
│   ├── types.ts                  # Tipos: Post, Highlight, Profile + encode/decode
│   └── components/
│       ├── ProfileHeader.svelte  # Foto, nombre, bio, estadísticas
│       ├── HighlightStories.svelte # Fila horizontal de highlights
│       ├── PostGrid.svelte       # Grilla 3×3 con drag & drop
│       ├── PostCard.svelte       # Celda individual (imagen/video/carrusel)
│       └── PostModal.svelte      # Modal al hacer click en un post
└── routes/
    ├── +page.svelte              # Editor (tab Editor / Vista previa)
    └── view/
        └── +page.svelte          # Vista pública para el cliente
```

---

## 🖼️ Tipos de media soportados

| Tipo | Descripción |
|---|---|
| `image` | URL directa a una imagen |
| `video` | URL directa a un video (`.mp4` recomendado) |
| `carousel` | Múltiples URLs, una por línea |

> **Tip:** Para links más cortos, usá URLs de CDN o servicios como Cloudinary, Imgur, o Uploadcare.

---

## ⚠️ Limitación del link

El link crece con el tamaño del perfil. Cuantos más posts y más largas las URLs, más largo el link. Para perfiles grandes, preferí URLs cortas de CDN.

---

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Si tenés una idea o encontraste un bug:

1. **Fork** el repo
2. Creá un branch: `git checkout -b feat/mi-feature`
3. Hacé tus cambios y commiteá: `git commit -m 'feat: agrego X'`
4. Push al branch: `git push origin feat/mi-feature`
5. Abrí un **Pull Request**

Para bugs o ideas, abrí un [Issue](https://github.com/gonzalezrujano/colis/issues) primero para discutirlo.

---

## 📄 Licencia

MIT © [Leonardo González](https://github.com/gonzalezrujano)

---

<div align="center">
Hecho con ❤️ para simplificar las propuestas de marketing en redes sociales.
</div>
