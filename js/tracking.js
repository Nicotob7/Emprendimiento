/* Eventos para Google Tag Manager: eventos y parámetros de interacción. */
(function () {
  'use strict';
  window.dataLayer = window.dataLayer || [];

  function place(el) {
    var box = el.closest('header, section, footer');
    if (!box) { return 'pagina'; }
    return box.id || String(box.className).split(' ')[0] || box.tagName.toLowerCase();
  }

  function serviceFor(el) {
    var serviceCard = el.closest('[data-service]');
    return el.getAttribute('data-service') || (serviceCard && serviceCard.getAttribute('data-service')) || '';
  }

  // Contacto: registra clics y el bloque/botón de origen, sin datos escritos por la persona.
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href]');
    if (!link) { return; }
    var name = null;
    if (link.href.indexOf('https://wa.me/') === 0) { name = 'whatsapp_click'; }
    else if (link.href.indexOf('mailto:') === 0) { name = 'email_click'; }
    else if (link.hostname === 'www.glasstech.cl') { name = 'glasstech_click'; }
    if (name) {
      window.dataLayer.push({
        event: name,
        cta_id: link.id || '',
        link_location: place(link),
        link_text: link.textContent.trim(),
        service: serviceFor(link)
      });
    }
  });

  var form = document.querySelector('.quote-form');
  if (form) {
    // Primer foco en un campo: mide el inicio una sola vez por carga de página.
    form.addEventListener('focusin', function () {
      if (form.dataset.trackingStarted) { return; }
      form.dataset.trackingStarted = 'true';
      window.dataLayer.push({ event: 'quote_form_start', form_id: form.id || 'quote-form' });
    });

    // Se dispara tras superar la validación HTML y antes de abrir WhatsApp.
    // Es una solicitud iniciada; no confirma que la persona haya enviado el mensaje.
    form.addEventListener('submit', function () {
      var service = form.elements['Servicio'];
      window.dataLayer.push({
        event: 'quote_form_submit',
        form_id: form.id || 'quote-form',
        service: service ? service.value : ''
      });
    });
  }

  // Marca cada servicio cuando al menos la mitad de su tarjeta entra en pantalla.
  if ('IntersectionObserver' in window) {
    var seenServices = new Set();
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var service = entry.target.getAttribute('data-service');
        if (entry.isIntersecting && service && !seenServices.has(service)) {
          seenServices.add(service);
          window.dataLayer.push({ event: 'service_view', service: service });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.service[data-service]').forEach(function (card) {
      observer.observe(card);
    });
  }
})();