/* Mejoras progresivas. La página funciona sin JavaScript. */
(function () {
  'use strict';

  // Año vigente en el pie de página
  var year = document.querySelector('[data-year]');
  if (year) { year.textContent = String(new Date().getFullYear()); }

  // Formulario de cotización: arma un mensaje y abre WhatsApp
  var form = document.querySelector('.quote-form');
  if (!form) { return; }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var data = new FormData(form);
    var lines = [
      'Hola Guiglass, quiero cotizar:',
      'Servicio: ' + data.get('Servicio'),
      'Comuna: ' + data.get('Comuna'),
      'Medidas: ' + (data.get('Medidas') || 'por definir')
    ];
    var phone = form.getAttribute('data-whatsapp');
    var url = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(lines.join('\n'));
    window.open(url, '_blank', 'noopener');
  });
})();
