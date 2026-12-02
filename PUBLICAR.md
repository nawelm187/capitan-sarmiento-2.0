# Cómo subir la guía a GitHub (paso a paso)

## Cada vez que cambies algo
1. Abrí **cmd** en la carpeta del proyecto:
   `cd C:\Users\franc\Desktop\nahu\capitan-sarmiento-2.0-main`
2. Revisá que todo esté bien y mirá qué falta:
   `npm run publicar`
3. Si dice **«Todo listo»**, subilo con un solo comando:
   `npm run publicar -- --subir --mensaje="lo que cambiaste"`

(También podés hacerlo a mano: `git add .` → `git commit -m "mensaje"` → `git push`.)

## La primera vez
1. Creá un repositorio **público y vacío** en https://github.com/new llamado `guia-sarmiento` (sin README).
2. En cmd, dentro de la carpeta:
   ```
   git init -b main
   git remote add origin https://github.com/TU-USUARIO/guia-sarmiento.git
   git add .
   git commit -m "primera version"
   git push -u origin main
   ```
3. En GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → rama `main`, carpeta `/ (root)` → Save**.
4. Esperá 2-3 minutos. Tu página queda en `https://TU-USUARIO.github.io/guia-sarmiento/`.

## Si la página da 404
`npm run publicar` te muestra tu rama y tu repositorio. Las causas más comunes:
- El repositorio es **privado** (tiene que ser público).
- Pages no está activado, o está en otra rama (la tuya es `master` y Pages mira `main`: `git branch -M main` y `git push -u origin main`).
- El usuario o el nombre del repositorio no coinciden con la dirección que estás abriendo.
- Pasaron menos de 3 minutos desde que guardaste en Settings → Pages.

## Después de publicar
- La ubicación del celular (punto azul y guía) **solo funciona con la página publicada (https)**.
- Probá: `npm run monitoreo` revisa que todos los archivos respondan.
