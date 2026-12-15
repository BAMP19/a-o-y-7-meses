# Nuestro Amor ♡

Regalo web de aniversario. HTML, CSS, JavaScript y SVG, sin frameworks, dependencias de instalación ni backend.

## 1. Personalizar la carta
Abre `index.html` en Visual Studio Code o un editor de texto. Busca el comentario `PERSONALIZA AQUÍ`. Cambia el saludo, reemplaza el párrafo `[Escribe aquí tu carta personal...]` por tu mensaje y edita la firma. Cada párrafo se escribe así:

```html
<p>Tu primer párrafo.</p>
<p>Tu segundo párrafo.</p>
```

Si necesitas escribir caracteres HTML especiales, usa `&amp;` para `&`, `&lt;` para `<` y `&gt;` para `>`. Puedes eliminar la clase `placeholder`. La firma inicial es Brayan. No hay un nombre de destinataria inventado.

## 2. Fecha y música
El contador empieza el 15 de mayo de 2025 a las 00:00, hora colombiana (UTC-5). Si necesitas cambiarlo, modifica `START` al inicio de `js/script.js` y los textos de fecha/aniversario de `index.html`. La celebración del 15 de diciembre de 2026 es fija, mientras que el contador sigue avanzando.

Se incluye una melodía instrumental original sintetizada para que puedas probar la página con música. Sustituye `assets/music/nuestra-cancion.mp3` por tu MP3 con el mismo nombre, si cuentas con los derechos necesarios para publicarlo. Alternativamente cambia el atributo `data-src` del elemento `audio`. La música intenta iniciar al primer clic y puede pausarse en el botón superior. Algunos navegadores móviles controlan el volumen del audio directamente, por lo que el fundido puede depender del dispositivo.

## 3. Abrir en tu computador
Extrae el ZIP completo y abre `index.html` en Chrome, Edge o Firefox. También puedes abrir la carpeta en VS Code y usar Live Server (opcional) o ejecutar `python -m http.server 8000` dentro de la carpeta y entrar a `http://localhost:8000`.

## 4. Publicar en tu hosting
En el administrador de archivos del hosting (por ejemplo, cPanel), abre `public_html` o crea una carpeta como `nuestro-amor`. Sube el contenido de la carpeta `NuestroAmor` (no únicamente el ZIP), conservando exactamente las rutas `css/`, `js/` y `assets/`. Si subes el ZIP, extráelo y revisa que `index.html` quede en la ubicación deseada. Abre tu dominio por HTTPS o la ruta `https://tudominio.com/nuestro-amor/`. Prueba el enlace en el teléfono antes de enviárselo.

La página no guarda datos ni solicita permisos; las fuentes de Google se cargan si hay internet y hay fuentes alternativas si no lo hay. Una URL pública no es privada: si la carta contiene información íntima, usa la protección por contraseña de tu hosting o comparte los archivos directamente.

## Archivos
- `index.html`: pantallas, carta y contenido personalizable.
- `css/styles.css`: diseño, transiciones, responsive y movimiento reducido.
- `js/script.js`: interacciones, jardín SVG, audio y contador.
- `assets/images/`: favicon y adorno floral vectorial.
- `assets/music/`: melodía instrumental local.

El jardín usa cinco letras compuestas de tulipanes SVG, en una línea para pantallas anchas y en dos líneas para móviles. No requiere imágenes externas para las flores. Las animaciones respetan `prefers-reduced-motion`.
