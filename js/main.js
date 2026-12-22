    // Year in footer
    document.getElementById('footerYear').textContent = '2005–' + new Date().getFullYear();

    // Mobile nav toggle
    const toggle = document.getElementById('navToggle');
    const mobileMenu = document.getElementById('navMobile');
    const iconMenu = document.getElementById('iconMenu');
    const iconClose = document.getElementById('iconClose');

    function setMenu(isOpen) {
      mobileMenu.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
      toggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
      iconMenu.style.display = isOpen ? 'none' : 'block';
      iconClose.style.display = isOpen ? 'block' : 'none';
    }
    toggle.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
    // Escape cierra el menú móvil y devuelve el foco al botón
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) { setMenu(false); toggle.focus(); }
    });

    // Close mobile menu on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        setMenu(false);
      });
    });

    // Active nav link on scroll
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu a');

    function updateActiveLink() {
      let current = '';
      sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        if (window.scrollY >= sectionTop) current = section.getAttribute('id');
      });
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + current);
      });
    }
    window.addEventListener('scroll', updateActiveLink, { passive: true });

    // Scroll animations (IntersectionObserver)
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

    // ---- Medición de conversiones (GA4 vía GTM) ----
    // Empuja un evento al dataLayer para que GTM lo capture (disparadores en GTM).
    function track(eventName, params) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: eventName, page_location: window.location.href }, params || {}));
    }

    // Texto legible del enlace (para el parámetro link_text)
    function textoEnlace(link) {
      return (link.getAttribute('aria-label') || link.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100);
    }

    // Delegación de eventos: cubre también los enlaces que inyecta site-layout.js
    document.addEventListener('click', function(e) {
      const link = e.target.closest ? e.target.closest('a[href]') : null;
      if (!link) return;
      const href = link.getAttribute('href') || '';
      if (/^tel:/i.test(href)) {
        track('phone_click', { link_text: textoEnlace(link) });
      } else if (/^mailto:/i.test(href)) {
        track('email_click', { link_text: textoEnlace(link) });
      } else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(href) || link.getAttribute('data-wa') === 'true') {
        track('whatsapp_click', { link_text: textoEnlace(link) });
      }
    });

    // ---- Formulario de contacto ----
    const form = document.getElementById('contactForm');

    const formMsg = document.getElementById('formMsg');

    // Muestra un mensaje de resultado debajo del título del formulario
    function showMsg(texto, ok) {
      if (!formMsg) { alert(texto); return; }
      formMsg.textContent = texto;
      formMsg.className = 'form-msg show ' + (ok ? 'ok' : 'err');
    }

    // Marca/limpia el error de un campo (texto bajo el campo + aria-invalid)
    function setFieldError(input, texto) {
      const grupo = input.closest('.form-group') || input.parentElement;
      let msg = grupo.querySelector('.field-error');
      if (texto) {
        input.setAttribute('aria-invalid', 'true');
        if (!msg) {
          msg = document.createElement('span');
          msg.className = 'field-error';
          msg.id = input.id + '-error';
          grupo.appendChild(msg);
        }
        msg.textContent = texto;
        input.setAttribute('aria-describedby', msg.id);
      } else {
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
        if (msg) msg.remove();
      }
    }

    // Valida los campos obligatorios por campo; devuelve {ok, nombre, telefono, email, mensaje}
    function readForm() {
      const campos = {
        nombre: document.getElementById('nombre'),
        telefono: document.getElementById('telefono'),
        email: document.getElementById('email'),
        mensaje: document.getElementById('mensaje')
      };
      const v = {};
      Object.keys(campos).forEach(k => { v[k] = campos[k].value.trim(); });

      const errores = {};
      if (!v.nombre) errores.nombre = 'Escribe tu nombre.';
      if (!v.telefono) errores.telefono = 'Escribe tu teléfono.';
      else if (!/^\+?[0-9][0-9 ()-]{7,17}$/.test(v.telefono)) errores.telefono = 'Revisa el teléfono: solo números, por ejemplo +56 9 1234 5678.';
      if (!v.email) errores.email = 'Escribe tu correo.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errores.email = 'Ingresa un correo válido, por ejemplo nombre@correo.cl.';
      if (!v.mensaje) errores.mensaje = 'Cuéntanos brevemente el trabajo que necesitas.';

      Object.keys(campos).forEach(k => setFieldError(campos[k], errores[k] || ''));
      const primero = Object.keys(campos).find(k => errores[k]);
      if (primero) {
        showMsg('Revisa los campos marcados antes de enviar.', false);
        campos[primero].focus();
        return { ok: false };
      }
      return { ok: true, nombre: v.nombre, telefono: v.telefono, email: v.email, mensaje: v.mensaje };
    }

    // Si volvemos de un POST sin JS (contacto.php redirige con ?enviado / ?error)
    if (form) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('enviado') === '1') showMsg('Gracias, recibimos tu solicitud. Te contactaremos a la brevedad.', true);
      else if (params.get('error') === '1') showMsg('No pudimos enviar el correo. Intenta por WhatsApp o llámanos.', false);
    }

    // reCAPTCHA v3 (invisible). Deja "" para desactivarlo sin tocar más código.
    const RECAPTCHA_SITE_KEY = '6Leiv0IuAAAAAK3gOibJOuRQuMSrb6mgOYb7pDDr';

    // Envío por AJAX a contacto.php (PHP del hosting). Sin recargar la página.
    if (form) {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        const data = readForm();
        if (!data.ok) return;

        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) { submitBtn.disabled = true; }
        showMsg('Enviando…', true);

        const enviar = function(token) {
          const formData = new FormData(form);
          if (token) formData.set('g-recaptcha-response', token);

          fetch(form.getAttribute('action'), {
            method: 'POST',
            headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' },
            body: formData
          })
          .then(function(r) { return r.json(); })
          .then(function(res) {
            if (res.ok) {
              showMsg(res.mensaje || 'Gracias, recibimos tu solicitud.', true);
              form.reset();
              track('generate_lead', { form_id: 'contactForm', link_text: 'formulario_contacto' });
            } else {
              showMsg(res.mensaje || 'No pudimos enviar el correo. Intenta por WhatsApp o llámanos.', false);
            }
          })
          .catch(function() {
            showMsg('Hubo un problema de conexión. Intenta por WhatsApp o llámanos.', false);
          })
          .finally(function() {
            if (submitBtn) { submitBtn.disabled = false; }
          });
        };

        if (window.grecaptcha && RECAPTCHA_SITE_KEY && RECAPTCHA_SITE_KEY !== 'TU_SITE_KEY') {
          grecaptcha.ready(function() {
            grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: 'contacto' }).then(enviar).catch(function() { enviar(null); });
          });
        } else {
          enviar(null);
        }
      });
    }

    // Envío por WhatsApp: arma el mensaje con los datos del formulario
    const waBtn = document.getElementById('waSubmit');
    if (waBtn) {
      waBtn.addEventListener('click', function() {
        const data = readForm();
        if (!data.ok) return;
        const texto =
          'Hola DEPSA, los contacto desde su sitio web para cotizar un proyecto de demolición.%0A%0A' +
          'Nombre: ' + encodeURIComponent(data.nombre) + '%0A' +
          'Teléfono: ' + encodeURIComponent(data.telefono) + '%0A' +
          'Email: ' + encodeURIComponent(data.email) + '%0A' +
          'Proyecto: ' + encodeURIComponent(data.mensaje);
        track('whatsapp_click', { link_text: 'formulario_enviar_por_whatsapp' });
        window.open('https://wa.me/56966178569?text=' + texto, '_blank', 'noopener');
      });
    }

    // Lightbox de la galería (galeria.html)
    const galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
    const lightbox = document.getElementById('lightbox');
    if (galleryItems.length && lightbox) {
      const lbImg = lightbox.querySelector('.lightbox-img');
      const lbCap = lightbox.querySelector('.lightbox-caption');
      const lbDesc = lightbox.querySelector('.lightbox-desc');
      const lbCount = lightbox.querySelector('.lightbox-count');
      let current = 0;

      function showItem(index) {
        current = (index + galleryItems.length) % galleryItems.length;
        const item = galleryItems[current];
        lightbox.classList.remove('has-error');
        lbImg.src = item.getAttribute('data-src') || '';
        lbImg.alt = item.getAttribute('data-caption') || '';
        if (lbCap) lbCap.textContent = item.getAttribute('data-caption') || '';
        if (lbDesc) lbDesc.textContent = item.getAttribute('data-desc') || '';
        if (lbCount) lbCount.textContent = (current + 1) + ' / ' + galleryItems.length;
      }
      function openLightbox(index) {
        showItem(index);
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        document.body.classList.add('lb-open');
      }
      function closeLightbox() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        document.body.classList.remove('lb-open');
      }

      // Si la foto aún no existe, muestra el placeholder en vez de imagen rota
      lbImg.addEventListener('error', function() { lightbox.classList.add('has-error'); });

      galleryItems.forEach(function(item, i) {
        item.addEventListener('click', function() { openLightbox(i); });
      });

      lightbox.addEventListener('click', function(e) {
        if (e.target.hasAttribute('data-lb-close')) closeLightbox();
        else if (e.target.closest('[data-lb-prev]')) showItem(current - 1);
        else if (e.target.closest('[data-lb-next]')) showItem(current + 1);
      });

      document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') showItem(current - 1);
        else if (e.key === 'ArrowRight') showItem(current + 1);
      });
    }
