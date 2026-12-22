/**
 * Componentes del layout compartido (topbar, navbar, footer).
 * Se editan UNA sola vez aquí y se reflejan en todas las páginas
 * que usan <site-topbar>, <site-navbar> y <site-footer>.
 *
 * Atributos de <site-navbar>:
 *   base   "" si la página vive en la raíz, "../" si vive en /servicios/
 *   home   presente solo en index.html (los links del menú apuntan a #ancla
 *          en vez de a index.html#ancla, y el logo apunta a #inicio)
 *   active "proyectos" en galeria.html; vacío en el resto
 *
 * Atributos de <site-footer>:
 *   base   igual que en <site-navbar>
 */

const PHONE_DISPLAY = '+56 9 6617 8569';
const PHONE_TEL = 'tel:+56966178569';
const WA_LINK = 'https://wa.me/56966178569?text=Hola%20DEPSA%2C%20quiero%20cotizar%20una%20demolici%C3%B3n.';
const ICON_PHONE = '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M22 16.92V19.92A2 2 0 0 1 19.92 22 19.4 19.4 0 0 1 2 4.08 2 2 0 0 1 4.08 2H7.08A2 2 0 0 1 9 3.72L10.27 7.5A2 2 0 0 1 9.67 9.5L8.4 10.79A16 16 0 0 0 13.21 15.6L14.5 14.33A2 2 0 0 1 16.5 13.73L20.28 15A2 2 0 0 1 22 16.92Z"/></svg>';

class SiteTopbar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div class="topbar">
        <div class="container">
          <div class="topbar-right">
            <div class="topbar-item">
              <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              Lunes–Viernes 09:00–18:00 hrs
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

class SiteNavbar extends HTMLElement {
  connectedCallback() {
    const base = this.getAttribute('base') || '';
    const home = this.hasAttribute('home');
    const active = this.getAttribute('active') || '';
    const sec = (id) => home ? `#${id}` : `/#${id}`;
    const cls = (name) => active === name ? ' class="active"' : '';

    this.innerHTML = `
      <nav class="navbar" role="navigation" aria-label="Navegación principal">
        <div class="container">
          <a href="${home ? '#inicio' : '/'}" class="nav-logo" aria-label="DEPSA Demoliciones - Inicio">
            <img src="${base}img/logo-navbar.svg" width="221" height="95" alt="DEPSA Demoliciones - empresa de demoliciones en Santiago" style="height:95px;width:auto;max-width:260px;object-fit:contain" />
          </a>

          <div class="nav-row">
            <ul class="nav-menu" role="list">
              <li><a href="${sec('inicio')}"${cls('inicio')}>Inicio</a></li>
              <li class="nav-item-dropdown">
                <a href="${sec('servicios')}">Servicios <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></a>
                <ul class="nav-dropdown">
                  <li><a href="${base}servicios/demolicion-de-edificios.html">Demolición a pequeña y gran escala</a></li>
                  <li><a href="${base}servicios/demolicion-de-galpones.html">Galpones y bodegas</a></li>
                  <li><a href="${base}servicios/movimientos-de-tierra.html">Movimientos de tierra</a></li>
                  <li><a href="${base}servicios/retiro-de-asbesto.html">Retiro de asbesto</a></li>
                  <li><a href="${base}servicios/retiro-de-escombros.html">Retiro de escombros</a></li>
                </ul>
              </li>
              <li><a href="${sec('nosotros')}">Nosotros</a></li>
              <li><a href="${home ? '#proyectos' : base + 'galeria.html'}"${cls('proyectos')}>Proyectos</a></li>
              <li><a href="${sec('contacto')}">Contacto</a></li>
            </ul>
          </div>

          <button class="nav-toggle" id="navToggle" aria-label="Abrir menú" aria-expanded="false">
            <img src="${base}img/logo-icon-e.svg" width="40" height="40" alt="" id="iconMenu" />
            <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" id="iconClose" style="display:none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <!-- Mobile menu -->
        <div class="nav-mobile" id="navMobile" role="menu">
          <a href="${sec('inicio')}" role="menuitem">Inicio</a>
          <a href="${sec('servicios')}" role="menuitem">Servicios</a>
          <a href="${base}servicios/demolicion-de-edificios.html" role="menuitem" class="nav-sub">Demolición a pequeña y gran escala</a><a href="${base}servicios/demolicion-de-galpones.html" role="menuitem" class="nav-sub">Galpones y bodegas</a><a href="${base}servicios/movimientos-de-tierra.html" role="menuitem" class="nav-sub">Movimientos de tierra</a><a href="${base}servicios/retiro-de-asbesto.html" role="menuitem" class="nav-sub">Retiro de asbesto</a><a href="${base}servicios/retiro-de-escombros.html" role="menuitem" class="nav-sub">Retiro de escombros</a>
          <a href="${sec('nosotros')}" role="menuitem">Nosotros</a>
          <a href="${home ? '#proyectos' : base + 'galeria.html'}" role="menuitem">Proyectos</a>
          <a href="${sec('contacto')}" role="menuitem">Contacto</a>
          <a href="${PHONE_TEL}" class="btn btn-primary">
            ${ICON_PHONE}
            ${PHONE_DISPLAY}
          </a>
        </div>
      </nav>
    `;
  }
}

class SiteFooter extends HTMLElement {
  connectedCallback() {
    const base = this.getAttribute('base') || '';

    this.innerHTML = `
      <footer class="footer" role="contentinfo">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-brand">
              <div class="footer-logo"><img src="${base}img/logo-navbar.svg" width="270" height="116" alt="DEPSA Demoliciones" loading="lazy" /></div>
              <p>Empresa especializada en demoliciones con más de 25 años de experiencia en Santiago y regiones. Seguridad, rapidez y cumplimiento normativo en cada proyecto.</p>
            </div>
            <div class="footer-col">
              <h4>Empresa</h4>
              <ul>
                <li><a href="/#inicio">Inicio</a></li>
                <li><a href="/#nosotros">Nosotros</a></li>
                <li><a href="${base}galeria.html">Proyectos</a></li>
                <li><a href="/#contacto">Contacto</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Servicios</h4>
              <ul>
                <li><a href="${base}servicios/demolicion-de-edificios.html">Demolición a pequeña y gran escala</a></li>
                <li><a href="${base}servicios/demolicion-de-galpones.html">Galpones y bodegas</a></li>
                <li><a href="${base}servicios/movimientos-de-tierra.html">Movimientos de tierra</a></li>
                <li><a href="${base}servicios/retiro-de-asbesto.html">Retiro de asbesto</a></li>
                <li><a href="${base}servicios/retiro-de-escombros.html">Retiro de escombros</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>Contacto</h4>
              <ul>
                <li><a href="${PHONE_TEL}">${PHONE_DISPLAY}</a></li>
                <li><a href="mailto:contacto@depsademoliciones.cl">contacto@depsademoliciones.cl</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom"><span>© <span id="footerYear"></span> DEPSA Demoliciones. Todos los derechos reservados.</span><span>Hecho con amor por <a href="https://horion.cl/?ref=depsa" rel="noopener" style="color:inherit;text-decoration:underline">Horion</a> <span aria-hidden="true">&#9829;</span></span></div>
        </div>
      </footer>

      <div class="float-cta" role="complementary" aria-label="Contacto rápido">
        <a href="${WA_LINK}" target="_blank" rel="noopener" class="float-btn float-phone" data-wa="true" aria-label="Escribir por WhatsApp" title="WhatsApp: ${PHONE_DISPLAY}"><svg width="22" height="22" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg></a>
      </div>
    `;
  }
}

customElements.define('site-topbar', SiteTopbar);
customElements.define('site-navbar', SiteNavbar);
customElements.define('site-footer', SiteFooter);
