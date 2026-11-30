# SeaAnime Cinubo Provider Extension

## Descripción
Esta extensión de tipo custom-source para SeaAnime obtiene anime del catálogo de Cinubo.com y los ordena por idioma (sub/dub/both) para visualizarlos dentro de la aplicación.

## Características
- Obtiene listados de anime de Cinubo.com
- Ordena automáticamente por idioma: `sub` > `dub` > `both`
- Soporta búsqueda y paginación
- Devuelve objetos compatibles con AniList/SeaAnime
- Detección de idioma desde los campos de Cinubo

## Instalación
1. Sube los archivos (`manifest.json`, `provider.js`, `README.md`) a tu repositorio de GitHub en la carpeta `seanime-cinubo-extension`
2. En SeaAnime, ve a **Extensions → Playground**
3. Selecciona **Custom Source** o **Add custom source**
4. Pega la URL del manifiesto:
   `https://raw.githubusercontent.com/Araxiiel/cinubo-extension/main/seanime-cinubo-extension/manifest.json`
5. Haz clic en **Add** o "Load"
6. Reinicia SeaAnime si es necesario

## Uso
La extensión proporciona los siguientes métodos:
- `listAnime(search, page, perPage)` — Buscar y listar anime con paginación
- `getAnime(id)` — Obtener detalles de un anime por su ID
- `getAnimeMetadata(id)` — Obtener metadatos del anime
- `getAnimeWithRelations(id)` — Obtener anime con relaciones (vacio por limitación de Cinubo)
- `getSettings()` — Devuelve configuración del proveedor

## Ordenamiento por idioma
Los anime se ordenan automáticamente según su campo de idioma:
- `sub` — Versiones subtituladas prioridad alta
- `dub` — Versiones dobladas
- `both` — Ambas disponibles
- Desconocido/predeterminado → `both`

## Desarrollo
- Archivo JavaScript: `provider.js`
- Manifiesto: `manifest.json`
- La clase `Provider` implementa la clase abstracta `CustomSource` de SeaAnime
- Los objetos media siguen los esquemas JSON de AniList

## Limitaciones de la API
- Cinubo.com no tiene una API pública documentada
- La extensión obtiene el catálogo directamente del sitio web
- Algunos metadatos (estudios, relaciones, staff) pueden estar limitados
- Los detalles de episodio y servidores no están incluidos (es una extensión de listado de fuentes personalizadas)