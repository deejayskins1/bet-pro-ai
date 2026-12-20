# BET PRO AI v2 — NBA + Fútbol

Aplicación web responsive y preparada como PWA instalable en iPhone (cuando esté publicada mediante HTTPS).

## Qué funciona ahora
- Panel para NBA y fútbol.
- Cambio entre deportes y mercados.
- Buscador de eventos.
- Constructor manual de combinadas.
- Cálculo de cuota combinada y retorno bruto potencial.
- Guardado de cupones en el navegador.
- Compartir combinadas mediante el menú nativo del móvil, enlace y WhatsApp.
- Los enlaces de combinadas permiten abrir la selección compartida en la app.
- Estado de conexiones y modo demostración.
- Backend separado para mantener privadas las claves API.

## Importante
Los eventos mostrados en modo demo son ejemplos ficticios. Esta versión NO consulta calendarios, alineaciones, lesiones, estadísticas ni cuotas reales. No se debe usar para apostar con dinero real.

## Requisitos
Node.js 20+ y npm.

## Instalación
1. Descomprime el ZIP.
2. Abre una terminal en la carpeta.
3. Ejecuta `npm install`.
4. Copia `.env.example` a `.env`.
5. Ejecuta `npm run dev`.
6. Abre en el navegador la dirección que indique Vite (normalmente `http://localhost:5173`).

## Activar proveedores de datos
Se necesitan claves de API de los proveedores y adaptar las rutas del servidor a los endpoints/planes contratados.

- Fútbol: [API-Football](https://www.api-football.com/)
- Baloncesto: [API-Basketball](https://www.api-basketball.com/)

En `.env` añade:
```
API_FOOTBALL_KEY=tu_clave
API_BASKETBALL_KEY=tu_clave
```
No compartas las claves en chats ni las pongas en `src/`. Las claves deben quedarse en el servidor. Revisa antes el coste, límites, ligas y disponibilidad de alineaciones/estadísticas de cada plan.

## Instalar en iPhone
Esta carpeta todavía no es una app instalada ni está publicada en Internet. Primero hay que desplegar el proyecto en un hosting con HTTPS. Después:
1. Abre el sitio en Safari.
2. Pulsa Compartir.
3. Elige «Añadir a pantalla de inicio».

## Próximas fases
1. Integración real de calendario de fútbol y NBA.
2. Alineaciones confirmadas, bajas y lesiones.
3. Estadísticas por jugador y equipo.
4. Motor de análisis probabilístico con datos históricos.
5. Tests y despliegue HTTPS.


## Preparación móvil añadida
- Manifiesto PWA y nombre/icono para «Añadir a pantalla de inicio».
- Service worker con caché básica de la aplicación.
- El modo sin conexión no incluye datos deportivos en directo.
- El backend debe desplegarse por separado o junto al frontend; las claves API solo van en el servidor.

## Para continuar desde el iPhone
La publicación requiere una cuenta de hosting y autorizar el despliegue. No puedo publicar en una cuenta personal sin que el titular inicie sesión y autorice el acceso. El ZIP contiene el proyecto preparado; no es todavía una app disponible en App Store.


## Compartir con otras personas
Una vez publicada la aplicación en una URL HTTPS pública:
- Envía el enlace principal a tus amigos; podrán abrirla en Safari/Chrome sin instalar desde App Store.
- Desde «Constructor», usa «Compartir combinada / enlace» o «Compartir por WhatsApp».
- El enlace de una combinada lleva las selecciones codificadas en la URL; no contiene datos personales ni realiza apuestas.

**Limitaciones actuales:** no hay cuentas de usuario, sincronización entre dispositivos, administración multiusuario ni alojamiento público configurado. El historial sigue guardado localmente en cada dispositivo. Para que todos puedan entrar mediante un enlace, hay que desplegar el proyecto en un hosting HTTPS y compartir esa URL.
