# Manual de medición de Guiglass: GTM y GA4

Este documento explica la implementación de medición preparada para el sitio Guiglass, qué representa cada evento y cómo configurar Google Tag Manager (GTM) para enviarlos a Google Analytics 4 (GA4). Está pensado como referencia para retomar la configuración más adelante.

## Estado de la implementación

- El sitio incluye el contenedor de GTM `GTM-MV4SX6QH` en `index.html`.
- La captura compartida muestra una etiqueta base de Google con ID de medición GA4 `G-WJZCGN5RVG`, con activador `Initialization - All Pages`.
- `js/tracking.js` prepara eventos en `dataLayer` para clics, formulario e interés por servicios.
- Los activadores que se ven en la captura se llaman `GTM_btn_whatsapp_contacto`, `GTM_btn_correo_contacto` y `GTM_btn_whatsapp_flotante`. Sus nombres no muestran sus condiciones internas. Hay que abrirlos para confirmar si buscan un ID, una URL u otra condición.
- La estructura objetivo de este manual usa activadores de **Evento personalizado** para escuchar los nombres que `tracking.js` envía a `dataLayer`.
- La captura no permite confirmar que las etiquetas actuales estén usando esos eventos ni qué nombres de evento y parámetros envían. La configuración de GTM aún debe alinearse y verificarse en Vista previa.

## Conceptos básicos

- **Contenedor de GTM (`GTM-...`)**: carga el sistema de etiquetas administradas en GTM.
- **ID de medición de GA4 (`G-...`)**: identifica la propiedad y el flujo web de GA4 al que se envían los datos.
- **Etiqueta**: la acción que GTM ejecuta. Por ejemplo, enviar un evento a GA4.
- **Activador**: la condición que indica cuándo ejecutar la etiqueta. Por ejemplo, cuando GTM recibe el evento `whatsapp_click`.
- **`dataLayer`**: una cola de eventos y parámetros que el código del sitio entrega a GTM.
- **Variable de capa de datos**: permite leer en GTM un parámetro como `service` o `cta_id`.
- **ID de HTML**: identifica un elemento concreto, como `btn_whatsapp_contacto`. Por sí solo no envía información. El código también envía eventos con parámetros para que la medición no dependa únicamente de esos IDs.

El flujo esperado es:

```text
Acción de la persona
  → js/tracking.js agrega un evento a dataLayer
  → un activador de Evento personalizado lo detecta
  → una etiqueta de evento de GA4 envía el evento y sus parámetros
  → el evento aparece en la propiedad de GA4
```

## Qué significa cada evento

| Evento | Cuándo se genera | Parámetros enviados | Intención de la medición |
|---|---|---|---|
| `whatsapp_click` | Al pulsar cualquier enlace `wa.me` de la página. | `cta_id`, `link_location`, `link_text` y `service` cuando el enlace pertenece a una tarjeta de servicio. | Saber cuántas personas abren WhatsApp, desde qué botón o zona, y qué servicio les interesó. No confirma que hayan enviado el mensaje. |
| `email_click` | Al pulsar un enlace `mailto:`. | `cta_id`, `link_location`, `link_text`. | Medir el inicio de contacto por correo. No confirma que se haya redactado ni enviado un correo. |
| `quote_form_start` | La primera vez que una persona pone foco en un campo del formulario, por carga de página. | `form_id` (actualmente `cotizar`). | Detectar que comenzó el formulario, aunque no lo haya completado. |
| `quote_form_submit` | Cuando el formulario válido se envía desde el sitio. | `form_id` y `service` seleccionado. | Medir una solicitud iniciada. El sitio prepara un mensaje y abre WhatsApp; no verifica que se envíe. |
| `service_view` | Cuando al menos el 50 % de una tarjeta de servicio entra en pantalla. Se cuenta una vez por tarjeta y carga de página. | `service`. | Comparar qué servicios llegaron a verse durante la visita; una vista no implica que la persona haya leído toda la tarjeta. |
| `glasstech_click` | Al pulsar un enlace a `www.glasstech.cl`, si existe en la página. | El código actual entrega `link_location` y `link_text`. | Medir una salida al sitio del proveedor. Es opcional y no forma parte de la medición principal residencial. |

### Valores de `service`

Las tarjetas usan estas claves estables:

- `ventanas_termopanel`
- `cortinas_cristal`
- `cierre_piscina`

En `quote_form_submit`, `service` toma el texto de la opción seleccionada en el formulario, por ejemplo `Ventanas termopanel`. Por ahora, ese valor tiene formato distinto al slug de las tarjetas. Al comparar informes, considera esa diferencia o normaliza los valores en una futura edición del código.

### IDs añadidos a los botones

`index.html` contiene IDs para identificar el origen de clics:

- `btn_whatsapp_header`
- `btn_whatsapp_hero`
- `btn_whatsapp_ventanas`
- `btn_whatsapp_cortinas`
- `btn_whatsapp_piscina`
- `btn_whatsapp_contacto`
- `btn_correo_contacto`

La versión local no tiene un botón flotante; por eso no contiene `btn_whatsapp_flotante`. Un activador que requiera ese ID no se activará en esta versión.

## Configuración de GTM

### 1. Mantener la etiqueta base

Conservar la etiqueta de Google `G-WJZCGN5RVG` con su activador `Initialization - All Pages`. No instalar una segunda etiqueta base. `GTM-MV4SX6QH` es el ID del contenedor de GTM y cumple una función distinta del ID `G-WJZCGN5RVG` de GA4.

### 2. Crear variables de capa de datos

En **Variables → Variables definidas por el usuario → Nueva → Configuración de variable → Variable de capa de datos**, crear estas variables con **Versión 2**:

| Nombre sugerido en GTM | Nombre de variable de capa de datos |
|---|---|
| `DLV - cta_id` | `cta_id` |
| `DLV - link_location` | `link_location` |
| `DLV - link_text` | `link_text` |
| `DLV - service` | `service` |
| `DLV - form_id` | `form_id` |

### 3. Crear activadores de Evento personalizado

En **Activadores → Nuevo → Configuración del activador → Evento personalizado**, usar “Todos los eventos personalizados” y crear:

| Nombre sugerido del activador | Nombre del evento |
|---|---|
| `CE - whatsapp_click` | `whatsapp_click` |
| `CE - email_click` | `email_click` |
| `CE - quote_form_start` | `quote_form_start` |
| `CE - quote_form_submit` | `quote_form_submit` |
| `CE - service_view` | `service_view` |

El nombre debe coincidir exactamente, incluyendo guiones bajos. Un activador de Evento personalizado escucha el valor `event` que se envió dentro de `dataLayer`.

### 4. Crear o adaptar etiquetas de evento de GA4

Cada etiqueta debe ser de tipo **Google Analytics: evento de GA4** y usar la etiqueta de Google existente. Configurar estos nombres y parámetros:

| Nombre de evento GA4 | Activador | Parámetros |
|---|---|---|
| `whatsapp_click` | `CE - whatsapp_click` | `cta_id` = `{{DLV - cta_id}}`; `link_location` = `{{DLV - link_location}}`; `link_text` = `{{DLV - link_text}}`; `service` = `{{DLV - service}}` |
| `email_click` | `CE - email_click` | `cta_id` = `{{DLV - cta_id}}`; `link_location` = `{{DLV - link_location}}`; `link_text` = `{{DLV - link_text}}` |
| `quote_form_start` | `CE - quote_form_start` | `form_id` = `{{DLV - form_id}}` |
| `quote_form_submit` | `CE - quote_form_submit` | `form_id` = `{{DLV - form_id}}`; `service` = `{{DLV - service}}` |
| `service_view` | `CE - service_view` | `service` = `{{DLV - service}}` |

Para `glasstech_click`, crear un activador y una etiqueta solo si también se quiere analizar ese enlace externo.

### 5. Evitar eventos duplicados

Las etiquetas actuales de la captura parecen usar activadores vinculados a botones específicos. Si una etiqueta envía `whatsapp_click` tanto por su activador de ID como por `CE - whatsapp_click`, el clic podría contarse dos veces.

Para la medición propuesta, usar una etiqueta de GA4 por evento y hacer que la etiqueta de WhatsApp escuche `CE - whatsapp_click`. El parámetro `cta_id` distingue `btn_whatsapp_header`, `btn_whatsapp_ventanas` y los demás. Reutilizar o pausar la etiqueta del botón flotante, ya que ese elemento no existe en la versión local. Aplicar la misma lógica al correo.

## Qué datos se envían y cuáles no

La medición preparada no envía `Comuna` ni `Medidas` a GA4. `quote_form_submit` solo manda el formulario (`form_id`) y el servicio escogido (`service`). No enviar nombres, teléfonos, correos personales, mensajes libres, comuna ni medidas como parámetros de Analytics.

Cuando se envía el formulario, `js/main.js` incorpora servicio, comuna y medidas al mensaje de WhatsApp que abre el navegador. Eso es parte del contacto con Guiglass, no de los parámetros definidos en `dataLayer`.

## Prueba antes de publicar

1. Abrir la copia del sitio por HTTP local, por ejemplo con Live Server. Una dirección habitual es `http://127.0.0.1:5500/`; usar la URL exacta que muestre el navegador.
2. En GTM, hacer clic en **Vista previa** e ingresar esa URL.
3. En Tag Assistant, comprobar que al realizar cada acción aparece el evento correspondiente y se activa una sola etiqueta GA4:
   - Clic en WhatsApp → `whatsapp_click`.
   - Clic en correo → `email_click`.
   - Foco en el primer campo → `quote_form_start`.
   - Envío válido del formulario → `quote_form_submit`.
   - Mostrar al menos la mitad de una tarjeta → `service_view`.
4. Revisar que los valores de `cta_id`, `link_location`, `service` y `form_id` lleguen como se espera.
5. En pruebas del formulario, usar valores ficticios y no enviar el mensaje desde WhatsApp.
6. Revisar el espacio de trabajo de GTM y no publicar hasta completar las comprobaciones.

El sitio local carga el mismo contenedor `GTM-MV4SX6QH`. Si sus etiquetas apuntan a la propiedad GA4 real, las pruebas podrían enviar datos de desarrollo a la medición de Guiglass. Para separar los datos, usar una propiedad de prueba o configurar una condición para el entorno local.

## Eventos clave en GA4

Como indicadores de intención de contacto, se pueden marcar `whatsapp_click` y `quote_form_submit` como **eventos clave**. El segundo significa que se abrió una solicitud hacia WhatsApp; no representa necesariamente un mensaje enviado, una consulta recibida ni una venta.

`quote_form_start`, `service_view` y `email_click` pueden quedar como eventos de análisis. Marcar un evento como clave sirve para destacar una acción relevante en los informes; no cambia la acción que mide.

Después de recibir datos, en GA4 se pueden crear dimensiones personalizadas de alcance **Evento** para `service`, `cta_id` y `link_location`, desde **Administrar → Visualización de datos → Definiciones personalizadas**. Así se pueden comparar servicios y posiciones de los botones en exploraciones e informes.

## Referencias oficiales de Google

- [Activador de evento personalizado en GTM](https://support.google.com/tagmanager/answer/7679219?hl=es)
- [Configurar eventos de GA4 en GTM](https://support.google.com/tagmanager/answer/13034206)
- [Variables definidas por el usuario en GTM](https://support.google.com/tagmanager/answer/7683362/)
- [Dimensiones y métricas personalizadas de GA4](https://support.google.com/analytics/answer/14240153?hl=es)
- [Eventos clave en GA4](https://support.google.com/analytics/answer/9267568?hl=es)