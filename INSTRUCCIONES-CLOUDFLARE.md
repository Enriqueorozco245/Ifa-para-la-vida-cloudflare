# Ifá para la vida — copia paralela para Cloudflare

Este paquete es una copia separada de la aplicación. No cambia el sitio actual,
`ifaparalavida.com`, sus DNS, sus nameservers ni los datos existentes.

## Qué conserva

- Contenidos, imágenes, libros, música, cursos, artículos y PWA.
- Aplicación dinámica en Cloudflare Workers.
- Base D1 independiente para suscriptores.
- Compatibilidad con la identidad por correo verificada mediante Cloudflare Access.

## Qué no contiene

- Contraseñas, tokens ni secretos de PayPal o Mercado Pago.
- Correos de suscriptores dentro del código o del repositorio.
- El dominio `ifaparalavida.com` ni cambios de DNS.

## Orden seguro de puesta en marcha

1. Conectar este código a un repositorio privado.
2. Crear una base D1 nueva llamada `ifa-para-la-vida-copy`.
3. Sustituir el identificador provisional
   `00000000-0000-4000-8000-000000000000` de `wrangler.jsonc` por el
   identificador de esa base nueva.
4. Ejecutar la migración `migrations/0001_subscribers.sql`.
5. Desplegar el Worker con su dirección temporal `*.workers.dev`.
6. Activar Cloudflare Access para esa dirección temporal y usar One-time PIN
   como método de identificación por correo.
7. Copiar los suscriptores directamente a la nueva D1 mediante un procedimiento
   privado; nunca guardar sus correos en el repositorio.
8. Probar la dirección temporal desde Venezuela.

Los secretos y webhooks de PayPal y Mercado Pago deben configurarse únicamente
después de una autorización separada. Hasta entonces, no se altera ningún pago.

## Comandos de preparación

```bash
npm install
npm run build
npm run cloudflare:db:create
npm run cloudflare:db:init
npm run cloudflare:deploy
```

Cloudflare Access puede cerrar la sesión desde
`/cdn-cgi/access/logout`. La aplicación acepta el correo validado que Cloudflare
Access entrega en `Cf-Access-Authenticated-User-Email` y lo compara con la base
de suscriptores.
