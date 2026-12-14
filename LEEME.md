# Landing · Dra. María Luque — Centro Vio Care

Página de una sola misión: **que la persona agende su consulta**. Todo lo demás
(servicios, videos, ubicación) existe para quitar dudas antes de ese clic.

---

## 1. Cómo verla

Abre `index.html` con doble clic. Funciona sin servidor.

Para revisarla como en un celular real (y que los videos y las animaciones se
comporten igual), hay un servidor local incluido:

```bash
node _tools/servir.js
# luego abre http://127.0.0.1:4173/index.html
```

Si el puerto está ocupado: `set PORT=4319 && node _tools/servir.js`

> `direccion-de-arte.html` es la muestra de dirección de arte aprobada. No es la
> página: sirve como referencia de color, tipografía, botones y movimiento.

---

## 2. Archivos

```
index.html          la página
css/sitio.css       todos los estilos (mobile primero)
js/sitio.js         animaciones, videos, botón fijo
img/                fotos optimizadas, logo por partes, favicons
video/              3 reels con audio + posters
fonts/              Plus Jakarta Sans y Lora (woff2)
vendor/             GSAP, ScrollTrigger, SplitText, Lenis (locales, sin CDN)
_tools/servir.js    servidor local para revisar
revision-sitio/     capturas y reporte de la revisión automática
```

**Sin dependencias externas.** Nada se descarga de internet: si el servidor cae,
la página sigue completa. Peso total de la primera pantalla: ~330 KB.

---

## 3. Dónde cambiar cada cosa

| Qué | Dónde |
|---|---|
| Textos de la portada | `index.html`, bloque `INICIO Portada` |
| Servicios (6 tarjetas) | `index.html`, bloque `INICIO Servicios` |
| Texto "Sobre mí" y la cita | `index.html`, bloque `INICIO Sobre mí` |
| Videos, títulos y descripciones | `index.html`, bloque `INICIO Videos` |
| Dirección, teléfonos, horario | `index.html`, bloque `INICIO Ubicación` |
| Color, tipografía, tamaños | `css/sitio.css`, variables en `:root` |
| Velocidad del movimiento | `js/sitio.js`, objeto `M` (`dur`, `stagger`, `dist`) |

Los reels se activan solos al entrar en pantalla, en silencio. El botón
**"Con sonido"** está siempre visible; al encenderlo se apaga el de los otros dos.

---

## 4. Datos: qué es real

Verificado en fuentes públicas (perfil de agenda de la doctora, Infoguía,
Instagram de Vio Care y el documento de identidad visual del centro):

- **Consultorio:** Centro Lido, Torre A, Nivel Galería, Local G1, El Rosal,
  Av. Francisco de Miranda, Caracas.
- **Agenda:** `centroviocare.bestclinic.io/online-appointment` (botón principal).
- **Doctora:** WhatsApp 0412-611-6900 · dra.marialuque@gmail.com ·
  Instagram [@dra.marialuque](https://www.instagram.com/dra.marialuque).
- **Centro:** 0212-953-1984 · 0414-100-0300 · Instagram
  [@centroviocare](https://www.instagram.com/centroviocare).
- **Cita textual de la doctora:** "Los ojos son el punto donde se mezclan alma y cuerpo."
- **Especialidad:** segmento anterior, catarata, superficie ocular.
- **Logo:** solo el de la doctora (marca + nombre + firma completa). El logo del
  centro no se usa, tal como pedía el documento de identidad.

Los tres videos y las seis fotos son material propio de la doctora.

---

## 5. Por validar antes de publicar

1. **Horario.** La página dice *lunes a sábado, 8:00 a. m. – 4:00 p. m.* (lo que
   dice el documento de identidad del centro). La agenda en línea marca hasta las
   5:00 p. m. Hay que decidir cuál queda.
2. **Botón principal.** Va a la agenda en línea de Vio Care. Si prefieren que
   abra el WhatsApp de la doctora, es cambiar 7 enlaces (todos dicen
   `online-appointment`).
3. **Credenciales.** No hay títulos, universidad, años de ejercicio ni sociedades
   publicados, así que **no se inventó ninguno**. Si los facilitan, entran en
   "Sobre mí" y en los datos estructurados.
4. **Testimonios.** No se incluyeron: no había ninguno verificable. Si hay
   pacientes dispuestos, van entre "Sobre mí" y "Videos".
5. **Estudios especiales.** Solo se nombra el Pentacam AXL, que es el que
   aparece publicado. Confirmar la lista completa (ecografía, biometría, etc.).
6. **Fotos.** No pude ver el contenido de las imágenes para describirlas, así que
   asigné: `dra-hero` en la portada, `dra-luque-1` en "Sobre mí", `equipo-1` en
   "El centro". Revisar que esas tres sean las que ella quiere destacar.
7. **Correo personal.** `dra.marialuque@gmail.com` está público en su ficha. Si
   prefiere no exponerlo, se borra del bloque de contacto y del JSON-LD.
8. **Dominio.** `centroviocare.com` todavía es una página "launching soon". Cuando
   exista la URL final, agregar `<link rel="canonical">` y `og:url` en el `<head>`
   (hay un comentario en su lugar).
9. **Foto de cataratas.** `img/cataratas-1100.webp` está lista pero **no se usa**:
   es una imagen clínica fuerte. Si la quieren, su sitio es la tarjeta de cirugía.

---

## 6. Cómo se comporta

- **Móvil primero** (375 px). Revisada a 360, 375, 768, 1024 y 1440 px.
- **Sin desplazamiento horizontal** en ningún ancho.
- **Sin JavaScript** la página se ve completa y se puede agendar: las animaciones
  son una mejora, nunca un requisito.
- **Con "Reducir movimiento"** desaparecen las animaciones decorativas (círculo,
  ondas, anillo) y los videos no se reproducen solos; se abren al tocarlos.
- **Ahorro de datos** activo: los videos no se descargan hasta que hacen falta.
- Todos los botones miden al menos 44 px de alto.
- Navegación por teclado con foco visible y enlace "Saltar al contenido".

## 7. Antes de entregar a producción

- Comprimir aún más los tres videos si el hosting es lento: hoy suman ~14 MB.
- Servir con HTTPS y caché larga para `img/`, `video/`, `fonts/` y `vendor/`.
- Revisar el enlace de Google Maps con la dirección exacta del local.
