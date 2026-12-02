# Guía de comandos · Guía Capitán Sarmiento

Todo se escribe en **cmd** (el símbolo del sistema de Windows), uno por uno, y se aprieta **Enter** después de cada uno.
Para abrir cmd: tecla Windows → escribir `cmd` → Enter.

> **Regla de oro:** siempre empezá entrando a la carpeta del proyecto (paso 1). Si el comando dice que no encuentra algo, casi seguro no estás en esa carpeta.

---

## A. Cada vez que te mando una versión nueva (zip)

1. Descomprimí el zip y **copiá su contenido encima de tu carpeta** (reemplazando los archivos).
2. Entrá a la carpeta del proyecto (cambiá la ruta si tu carpeta está en otro lado):
   ```
   cd C:\Users\IK\Desktop\capitan-sarmiento-2.0-main
   ```
3. Aplicá la actualización (arma datos, recorridos y revisa que no falte nada):
   ```
   node tools/apply-update.mjs
   ```
4. Prendé el servidor para probar:
   ```
   npm run serve
   ```
5. Abrí **http://localhost:8080** en Chrome y apretá **Ctrl+F5** (recarga limpia). Probá la guía.
6. Cuando termines de probar: volvé a cmd y apretá **Ctrl+C** (si pregunta, `S` + Enter).

---

## B. Para que la guía quede completa (se hace una vez, y se repite si cambia algo)

| Qué | Comando | Cuándo |
|---|---|---|
| Teléfonos, WhatsApp y horarios de los lugares | `npm run datos` y luego editar `fuentes\datos-lugares.txt` con el Bloc de notas, y volver a correr `npm run datos` | Cuando tengas los datos |
| Ver qué le falta a la guía | `npm run salud` | Para saber qué cargar primero |
| Farmacia de turno (desde internet) | `npm run turnos -- --web` | Cada semana (o dejar que GitHub lo haga solo, ver D) |
| Horarios de micros | editar `fuentes\transporte.txt` y correr `npm run transporte` | Cuando cambien |
| Colores reales de los techos (desde el satélite) | `npm install` (una sola vez) y luego `npm run colores` | Una vez; tarda unos minutos y necesita internet |
| Agregar o corregir casas | con el servidor prendido, abrir `localhost:8080/casas` | Cuando quieras |
| Ubicar o corregir lugares en el mapa | con el servidor prendido, abrir `localhost:8080/ubicar` | Cuando falte un lugar |
| Mover o borrar un lugar mal puesto | con el servidor prendido, abrir `localhost:8080/reubicar` | Cuando algo esté mal ubicado |
| Revisar lugares dudosos | con el servidor prendido, abrir `localhost:8080/revisar` | De vez en cuando |
| QR para pegar en los comercios | `npm run qr -- --lugares` | Cuando quieras imprimir |
| Recorridos automáticos | `npm run recorridos` | Después de mover o borrar lugares |
| Revisar que no haya errores | `npm run check` | Antes de subir |

---

## C. Subir la guía a GitHub

**La primera vez en esta PC:**

1. Instalá Git desde https://git-scm.com/download/win (dale "Next" a todo) y **cerrá y abrí cmd de nuevo**.
2. Configurá tu nombre (con tus datos):
   ```
   git config --global user.name "Tu Nombre"
   git config --global user.email "tu-email-de-github@ejemplo.com"
   ```
3. Creá un repositorio **público y vacío** en https://github.com/new llamado `guia-sarmiento` (sin README).
4. En cmd, dentro de la carpeta del proyecto (cambiá `TU-USUARIO` por tu usuario de GitHub):
   ```
   git init -b main
   git remote add origin https://github.com/TU-USUARIO/guia-sarmiento.git
   ```
5. En GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → rama `main`, carpeta `/ (root)` → Save**.

**Cada vez que quieras subir cambios:**

1. Revisá que todo esté bien:
   ```
   npm run publicar
   ```
2. Si dice **«Todo listo»**, subilo:
   ```
   npm run publicar -- --subir --mensaje="lo que cambiaste"
   ```
3. Esperá 2 o 3 minutos y abrí `https://TU-USUARIO.github.io/guia-sarmiento/`.

Si GitHub te pide usuario y contraseña: la contraseña de la cuenta no sirve, hay que crear un *token* (GitHub → Settings → Developer settings → Personal access tokens). Avisame y te guío.

**Si la página da 404:** corré `npm run publicar` y fijate la rama y el repositorio que muestra. Causas comunes: el repositorio es privado, Pages no está activado, o la rama se llama `master` en vez de `main` (se arregla con `git branch -M main` y `git push -u origin main`).

---

## D. Después de publicar

1. Revisar que todos los archivos respondan:
   ```
   npm run monitoreo
   ```
2. Probar en el celular (la ubicación y la guía paso a paso **solo funcionan con la página publicada**, no con `localhost`).
3. Contador de visitas: crear la cuenta gratis en https://www.goatcounter.com y pasarme el código.
4. La farmacia de turno se actualiza sola todos los días con GitHub Actions (archivo `.github/workflows/turnos.yml`), una vez que la página esté publicada.

---

## E. Si algo sale mal

| Problema | Qué hacer |
|---|---|
| «No se reconoce el comando» / «no encuentra el archivo» | Estás en otra carpeta: repetí el paso A2 |
| `npm run check` marca «usa el lugar inexistente» | Corré `npm run recorridos` y volvé a probar |
| La página se ve igual que antes | Ctrl+F5, o cerrar la pestaña y abrir de nuevo |
| El satélite de los mapas dice «Map data not yet available» | En la pantalla de mapa, bajá «Detalle del satélite» a «Normal» |
| Quiero volver a como estaba | `npm run respaldo` hace una copia; las copias quedan en la carpeta `respaldos` |
| Los ladrillos y texturas no se ven | Probá agregar `?materiales=0` a la dirección para apagarlos y avisame |

Cuando algo falle, **copiame lo que dice cmd completo** y te digo qué hacer.
