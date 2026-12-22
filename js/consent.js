/**
 * Consentimiento de cookies (Google Consent Mode v2) y aviso de cookies.
 *
 * Debe cargarse ANTES del snippet de Google Tag Manager: fija todo en
 * "denegado" por defecto y solo lo cambia si la persona acepta. Se edita
 * una sola vez aquí y aplica a todas las páginas.
 *
 * - Guarda la elección en localStorage (clave depsa_consent_v1) por 12 meses.
 * - Sin elección guardada, muestra el aviso (mobile first, no tapa el contenido).
 * - Cualquier enlace/botón con [data-consent-open] vuelve a abrir el aviso.
 */
(function () {
  'use strict';

  // Ruta base ("" en la raíz, "../" en /servicios/), deducida de la ruta de este script
  var actual = document.currentScript;
  var BASE = actual ? (actual.getAttribute('src') || '').replace(/js\/consent\.js.*$/, '') : '';

  var KEY = 'depsa_consent_v1';
  var DURACION_MS = 365 * 24 * 60 * 60 * 1000;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  var DENEGADO = {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'denied',
    personalization_storage: 'denied',
    security_storage: 'granted'
  };
  var ACEPTADO = {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
    analytics_storage: 'granted',
    functionality_storage: 'granted',
    personalization_storage: 'granted',
    security_storage: 'granted'
  };

  function leer() {
    try {
      var bruto = window.localStorage.getItem(KEY);
      if (!bruto) return null;
      var dato = JSON.parse(bruto);
      if (!dato || (dato.estado !== 'aceptado' && dato.estado !== 'rechazado')) return null;
      if (!dato.fecha || Date.now() - dato.fecha > DURACION_MS) return null;
      return dato.estado;
    } catch (e) { return null; }
  }

  function guardar(estado) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ estado: estado, fecha: Date.now() }));
    } catch (e) { /* sin almacenamiento: se pregunta de nuevo en la próxima visita */ }
  }

  // 1) Por defecto todo denegado (antes de que cargue GTM)
  gtag('consent', 'default', Object.assign({ wait_for_update: 500 }, DENEGADO));
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', true);

  // 2) Si ya hubo una elección anterior, se aplica de inmediato
  var previo = leer();
  if (previo === 'aceptado') gtag('consent', 'update', ACEPTADO);

  function aplicar(estado) {
    guardar(estado);
    gtag('consent', 'update', estado === 'aceptado' ? ACEPTADO : DENEGADO);
    window.dataLayer.push({ event: 'consent_update', consent_estado: estado });
  }

  // 3) Aviso visual
  var aviso = null;

  function cerrar() {
    if (aviso && aviso.parentNode) aviso.parentNode.removeChild(aviso);
    aviso = null;
  }

  function abrir() {
    if (aviso) return;
    aviso = document.createElement('div');
    aviso.className = 'cookie-banner';
    aviso.setAttribute('role', 'dialog');
    aviso.setAttribute('aria-live', 'polite');
    aviso.setAttribute('aria-label', 'Aviso de cookies');
    aviso.innerHTML =
      '<p class="cookie-text">Usamos cookies de medición para saber qué páginas se visitan y mejorar el sitio. ' +
      'Solo se activan si las aceptas. <a href="' + BASE + 'privacidad.html">Más información</a></p>' +
      '<div class="cookie-actions">' +
      '<button type="button" class="cookie-btn cookie-reject" data-consent="rechazado">Rechazar</button>' +
      '<button type="button" class="cookie-btn cookie-accept" data-consent="aceptado">Aceptar</button>' +
      '</div>';
    aviso.addEventListener('click', function (e) {
      var boton = e.target.closest('[data-consent]');
      if (!boton) return;
      aplicar(boton.getAttribute('data-consent'));
      cerrar();
    });
    document.body.appendChild(aviso);
  }

  function iniciar() {
    if (!leer()) abrir();
    document.addEventListener('click', function (e) {
      var disparador = e.target.closest('[data-consent-open]');
      if (!disparador) return;
      e.preventDefault();
      abrir();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
