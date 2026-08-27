/* =========================================================
   ACADEMIA DE BOMBEIRO CIVIL LUKAS — main.js
   JavaScript vanilla — sem dependências externas
   ========================================================= */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initHeaderScroll();
    initMobileDrawer();
    initSmoothScroll();
    initRevealAnimations();
    initCounters();
    initDynamicYear();
    initParallax();
    initGoogleReviews();
  });

  /* ---------- Header com efeito glassmorphism ao rolar ---------- */
  function initHeaderScroll() {
    var header = document.querySelector('.header');
    if (!header) return;

    function onScroll() {
      if (window.scrollY > 40) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Menu mobile (drawer lateral) ---------- */
  function initMobileDrawer() {
    var toggle = document.querySelector('.hamburger');
    var drawer = document.querySelector('.nav-drawer');
    var overlay = document.querySelector('.nav-drawer-overlay');
    if (!toggle || !drawer || !overlay) return;

    function openDrawer() {
      drawer.classList.add('is-active');
      overlay.classList.add('is-active');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
      drawer.classList.remove('is-active');
      overlay.classList.remove('is-active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    toggle.addEventListener('click', function () {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      isOpen ? closeDrawer() : openDrawer();
    });

    overlay.addEventListener('click', closeDrawer);

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDrawer();
    });
  }

  /* ---------- Smooth scroll para links internos ---------- */
  function initSmoothScroll() {
    var links = document.querySelectorAll('a[href^="#"]');
    links.forEach(function (link) {
      link.addEventListener('click', function (e) {
        var targetId = link.getAttribute('href');
        if (!targetId || targetId === '#') return;
        var target = document.querySelector(targetId);
        if (!target) return;
        e.preventDefault();
        var headerOffset = 78;
        var top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
        window.scrollTo({ top: top, behavior: 'smooth' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      });
    });
  }

  /* ---------- Animações de entrada (fade + slide up) ---------- */
  function initRevealAnimations() {
    var revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    if (!('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Contadores animados ---------- */
  function initCounters() {
    var counters = document.querySelectorAll('.counter__number[data-target]');
    if (!counters.length) return;

    function animateCounter(el) {
      var target = parseInt(el.getAttribute('data-target'), 10) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      var duration = 1400;
      var startTime = null;

      function step(timestamp) {
        if (!startTime) startTime = timestamp;
        var progress = Math.min((timestamp - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var value = Math.floor(eased * target);
        el.textContent = value + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = target + suffix;
        }
      }
      window.requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCounter);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Ano dinâmico no copyright ---------- */
  function initDynamicYear() {
    var yearEl = document.querySelector('[data-current-year]');
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  }

  /* ---------- Parallax scroll (transform, sem background-attachment: fixed) ----------
     Aplicado em no máximo 2-3 seções (hero, equipamentos e o glow da seção de
     localização). Desativado em mobile (<=767px) e quando o usuário prefere
     movimento reduzido, para não comprometer performance/jank em iOS/Android. */
  function initParallax() {
    var targets = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
    if (!targets.length) return;

    var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var isMobile = window.innerWidth <= 767;
    if (prefersReducedMotion || isMobile || !('requestAnimationFrame' in window)) {
      return;
    }

    var ticking = false;

    function update() {
      var viewportH = window.innerHeight;
      targets.forEach(function (el) {
        var speed = parseFloat(el.getAttribute('data-parallax-speed')) || 0.2;
        var rect = el.getBoundingClientRect();
        var elementCenter = rect.top + rect.height / 2;
        var distanceFromCenter = elementCenter - viewportH / 2;
        var offset = distanceFromCenter * speed * -1;
        el.style.transform = 'translate3d(0, ' + offset.toFixed(1) + 'px, 0)';
      });
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
      isMobile = window.innerWidth <= 767;
      if (isMobile) {
        targets.forEach(function (el) { el.style.transform = ''; });
        window.removeEventListener('scroll', onScroll);
      }
    });
  }

  /* ---------- Avaliações reais do Google (Google Places API) ----------
     Sem chave de API configurada, nada é renderizado aqui — nenhuma avaliação
     é inventada. Para exibir avaliações reais do perfil do Google:
       1. Gere uma chave em https://console.cloud.google.com/ com a
          "Maps JavaScript API" + "Places API" habilitadas e restrita ao
          domínio do site.
       2. Descubra o Place ID do negócio (https://developers.google.com/maps/documentation/places/web-service/place-id).
       3. Preencha window.LUKAS_GOOGLE_PLACES abaixo (ou via outra tag
          <script> antes deste arquivo) com { apiKey, placeId }.
     Quando configurado, este script carrega a Maps JavaScript API sob
     demanda e usa o PlacesService para buscar as avaliações reais e
     exibi-las no container #google-reviews. */
  function initGoogleReviews() {
    var container = document.getElementById('google-reviews');
    if (!container) return;

    var config = window.LUKAS_GOOGLE_PLACES || { apiKey: '', placeId: '' };
    if (!config.apiKey || !config.placeId) {
      return; // Sem credenciais: mantém apenas o CTA "Ver avaliações no Google".
    }

    window.__renderLukasGoogleReviews = function () {
      try {
        var map = new google.maps.Map(document.createElement('div'));
        var service = new google.maps.places.PlacesService(map);
        service.getDetails({ placeId: config.placeId, fields: ['review', 'rating', 'user_ratings_total'] }, function (place, status) {
          if (status !== google.maps.places.PlacesServiceStatus.OK || !place || !place.reviews) return;
          container.innerHTML = '';
          place.reviews.slice(0, 6).forEach(function (review) {
            var card = document.createElement('article');
            card.className = 'review-card glass';
            var stars = '★★★★★'.slice(0, review.rating) + '☆☆☆☆☆'.slice(0, 5 - review.rating);
            card.innerHTML =
              '<div class="review-card__stars" aria-hidden="true">' + stars + '</div>' +
              '<p class="review-card__text"></p>' +
              '<p class="review-card__author"></p>';
            card.querySelector('.review-card__text').textContent = review.text || '';
            card.querySelector('.review-card__author').textContent = review.author_name || 'Cliente Google';
            container.appendChild(card);
          });
        });
      } catch (err) {
        /* Falha silenciosa: mantém o CTA estático de fallback. */
      }
    };

    var script = document.createElement('script');
    script.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(config.apiKey) +
      '&libraries=places&callback=__renderLukasGoogleReviews';
    script.async = true;
    document.head.appendChild(script);
  }
})();
