# Galería de Autoridades · MPCH (Protocolo)
## Hoja de Google Sheets (pestaña "Autoridades"), fila 1 = encabezados
nombre | cargo | categoria (Regional/Provincial) | telefono | subcategoria (opcional) | orden (opcional) | activo (si/no, opcional) | foto_id (opcional)
## Fotos
Carpeta Drive compartida "Cualquier persona con el enlace: lector". Nombre del archivo = nombre en la hoja (tildes y mayúsculas no importan). Reemplazar foto = subir con el mismo nombre.
## Publicar
1. Editar config.js. 2. Subir todo a un repositorio GitHub. 3. Settings > Pages > Deploy from branch (main /root).
4. Poner logo en assets/logo-horizontal.png.
## API key
console.cloud.google.com > crear proyecto > habilitar Google Drive API > Credenciales > Clave de API > restricción HTTP referrer: https://USUARIO.github.io/* y solo Drive API.
