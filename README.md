# Si Hubieras Estado Allí — web del canal

Web estática gratuita del canal de YouTube «Si Hubieras Estado Allí», lista para GitHub Pages.
HTML/CSS/JS propio, sin dependencias ni frameworks. Las miniaturas y los vídeos se cargan desde YouTube.

## Estructura

```
si-hubieras-estado-alli-web/
├── index.html                  Portada inmersiva: «No leas la historia. Vívela
│                               desde dentro», escena a pantalla completa por
│                               episodio, Explorar por entornos sensoriales,
│                               Línea del tiempo, El Archivo, galería visual
│                               descargable, pódcast y Sobre el proyecto
├── vista-previa.html           Portada en un solo archivo (CSS/JS inline) para
│                               previsualizarla sin servidor
├── episodios/
│   ├── pompeya.html            Qué pasó en Pompeya en el 79 d. C.
│   ├── titanic.html            Qué pasó en el Titanic en 1912
│   ├── pripiat.html            Qué pasó en Prípiat en 1986
│   └── andes.html              Qué pasó en los Andes en 1972
├── assets/
│   ├── style.css               Diseño oscuro cinematográfico, responsive
│   └── app.js                  Buscador/filtros, parallax ratón+scroll, partículas
│                               por episodio, cursor, progreso (prefers-reduced-motion)
└── README.md                   Este archivo
```

Cada ficha sigue la plantilla: título de búsqueda + gancho («Cómo fue… desde dentro»),
ficha de inmersión rápida (lugar, fecha/hora, entorno, tu rol), vídeo incrustado con
«Ponte auriculares…», crónica sensorial por horas en segunda persona con 3 imágenes clave
(fotogramas/miniaturas de YouTube con pie sensorial), botón «Continúa la historia» al
desenlace en YouTube, bloque «¿Qué pasó realmente?» con rigor, pódcast «Los 5 Archivos
Secretos» (Riko y Nyla) y «Siguiente experiencia» con 2 episodios.

Explorar filtra por entornos sensoriales: En el mar, Bajo tierra (aún sin episodios),
En el aire, Fuego y ciudades y Naturaleza extrema; un episodio puede estar en varios.

## Verla en local

Opción rápida: abre `index.html` con doble clic en el navegador.

Opción recomendada (servidor local, igual que en producción):

```bash
cd si-hubieras-estado-alli-web
python3 -m http.server 8000
# abre http://localhost:8000
```

En Windows, si `python3` no funciona, prueba `py -m http.server 8000`.

## Publicarla gratis en GitHub Pages (cuando Sergi lo apruebe)

1. Crea un repositorio público en GitHub, por ejemplo `si-hubieras-estado-alli-web`.
2. Sube **el contenido de esta carpeta** (no la carpeta) a la raíz del repositorio:
   `index.html`, `episodios/`, `assets/` y `README.md`.
   - Desde la web de GitHub: «Add file → Upload files» y arrastra los archivos.
   - O con git:
     ```bash
     cd si-hubieras-estado-alli-web
     git init && git add . && git commit -m "Web del canal"
     git branch -M main
     git remote add origin https://github.com/TU-USUARIO/si-hubieras-estado-alli-web.git
     git push -u origin main
     ```
3. En el repositorio: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. En unos minutos la web estará en `https://TU-USUARIO.github.io/si-hubieras-estado-alli-web/`.
5. Enlázala en la descripción del canal de YouTube y en la bio de TikTok.

Sin dominio propio funciona igual; el dominio solo mejora la imagen y el SEO a medio plazo.
Si algún día se compra dominio: Settings → Pages → Custom domain, y un registro DNS CNAME
apuntando a `TU-USUARIO.github.io`.

## Añadir un episodio nuevo

1. Copia una ficha de `episodios/` y cambia título, textos, cronología y el ID del vídeo
   (en el `iframe` y en las miniaturas `i.ytimg.com/vi/ID/...`).
2. Añade su escena en `index.html`, con `data-cat` por entornos
   (`mar`, `tierra`, `aire`, `fuego`, `naturaleza`, separados por espacios si son varios)
   y `data-search` con palabras clave; y su punto en la Línea del tiempo.
3. Enlázala desde «Casos relacionados» de las demás fichas.

## Notas

- Botón de suscripción: https://www.youtube.com/@SiHubierasEstadoAlli
- Vídeos incrustados con `youtube-nocookie.com` (sin cookies hasta reproducir).
- Aviso de transparencia incluido en el pie: recreaciones asistidas por IA con rigor histórico.
