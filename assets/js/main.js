/* ==========================================================================
   Main JS — Interações, Navegação, Segmented Controls, Acordeões e Motion
   Referência: emilkowalski/skills (restraint, compositor-only, acessibilidade)
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Entrada coreografada única do Hero
     ------------------------------------------------------------------------ */
  function initHeroEntrance() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    if (prefersReducedMotion) {
      hero.classList.add('is-ready');
      return;
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        hero.classList.add('is-ready');
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Header Scroll State + Back-to-Top + ScrollSpy
     ------------------------------------------------------------------------ */
  function initNavigationState() {
    const header = document.getElementById('siteHeader');
    const backToTop = document.getElementById('backToTop');
    const navLinks = document.querySelectorAll('.nav-desktop .nav-link, .mobile-drawer__link');
    const sections = document.querySelectorAll('main section[id], footer[id]');

    const onScroll = () => {
      const y = window.scrollY;
      if (header) header.classList.toggle('is-scrolled', y > 24);
      if (backToTop) backToTop.classList.toggle('is-visible', y > 480);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            navLinks.forEach((link) => {
              const matches = link.getAttribute('href') === `#${id}`;
              link.classList.toggle('is-active', matches);
            });
          });
        },
        { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
      );

      sections.forEach((sec) => observer.observe(sec));
    }
  }

  /* ------------------------------------------------------------------------
     3. Menu Mobile Acessível (Drawer)
     ------------------------------------------------------------------------ */
  function initMobileDrawer() {
    const toggle = document.getElementById('navToggle');
    const drawer = document.getElementById('mobileDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    const closeBtn = document.getElementById('drawerClose');

    if (!toggle || !drawer || !backdrop) return;

    let isOpen = false;

    const setOpen = (next) => {
      isOpen = next;
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
      drawer.classList.toggle('is-open', isOpen);
      drawer.setAttribute('aria-hidden', String(!isOpen));
      backdrop.classList.toggle('is-open', isOpen);
      document.body.classList.toggle('drawer-open', isOpen);

      if (isOpen) {
        closeBtn?.focus({ preventScroll: true });
      } else {
        toggle.focus({ preventScroll: true });
      }
    };

    toggle.addEventListener('click', () => setOpen(!isOpen));
    closeBtn?.addEventListener('click', () => setOpen(false));
    backdrop.addEventListener('click', () => setOpen(false));

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (isOpen) setOpen(false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen) {
        setOpen(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && isOpen) {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Segmented Controls com Pílula Deslizante (Skills, Portfólio, Resumo)
     ------------------------------------------------------------------------ */
  function initSegmentedControls() {
    const groups = document.querySelectorAll('.segmented');

    groups.forEach((group) => {
      const buttons = Array.from(group.querySelectorAll('.segmented__btn'));
      const indicator = group.querySelector('.segmented__indicator');
      if (!buttons.length || !indicator) return;

      const updateIndicator = (activeBtn) => {
        const firstTop = buttons[0].offsetTop;
        const isWrapped = buttons.some((b) => Math.abs(b.offsetTop - firstTop) > 4);
        group.classList.toggle('is-wrapped', isWrapped);

        if (isWrapped) return;
        indicator.style.width = `${activeBtn.offsetWidth}px`;
        indicator.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
      };

      const setActive = (btn) => {
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        updateIndicator(btn);
        handleSegmentAction(group.dataset.segmented, btn);
      };

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => setActive(btn));
      });

      const initial = buttons.find((b) => b.classList.contains('is-active')) || buttons[0];
      updateIndicator(initial);

      window.addEventListener('resize', () => {
        const current = buttons.find((b) => b.classList.contains('is-active')) || buttons[0];
        updateIndicator(current);
      });

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          const current = buttons.find((b) => b.classList.contains('is-active')) || buttons[0];
          updateIndicator(current);
        });
      }
    });
  }

  function handleSegmentAction(type, btn) {
    if (type === 'skills') {
      const filter = btn.dataset.filter;
      const items = document.querySelectorAll('#skillsList .skill-row');
      const countEl = document.getElementById('skillsCount');
      let visible = 0;

      items.forEach((item) => {
        const match = filter === 'all' || item.dataset.cat === filter;
        item.hidden = !match;
        if (match) visible += 1;
      });

      if (countEl) {
        const label = filter === 'all' ? `${visible} ferramentas · 4 áreas` : `${visible} ferramentas nesta área`;
        countEl.textContent = label;
      }
    }

    if (type === 'portfolio') {
      const filter = btn.dataset.filter;
      const cards = document.querySelectorAll('#portfolioGrid .project-card');
      const countEl = document.getElementById('portfolioCount');
      let visible = 0;

      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.cat === filter;
        card.hidden = !match;
        if (match) {
          visible += 1;
          const media = card.querySelector('.reveal-media');
          if (media) media.classList.add('is-visible');
        }
      });

      if (countEl) {
        const padded = String(visible).padStart(2, '0');
        countEl.textContent = visible === 1 ? `${padded} projeto` : `${padded} projetos`;
      }
    }

    if (type === 'resume') {
      const targetId = btn.dataset.tab;
      document.querySelectorAll('.resume-panel').forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. Acordeões Editoriais (Certificações e Serviços)
     ------------------------------------------------------------------------ */
  function initAccordions() {
    document.querySelectorAll('[data-accordion]').forEach((accordion) => {
      const items = Array.from(accordion.querySelectorAll('.accordion-item'));

      items.forEach((item) => {
        const trigger = item.querySelector('.accordion-trigger');
        if (!trigger) return;

        trigger.addEventListener('click', () => {
          const willOpen = !item.classList.contains('is-open');

          items.forEach((other) => {
            const otherTrigger = other.querySelector('.accordion-trigger');
            other.classList.remove('is-open');
            otherTrigger?.setAttribute('aria-expanded', 'false');
          });

          if (willOpen) {
            item.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Reveal único por clip-path nas imagens do portfólio
     ------------------------------------------------------------------------ */
  function initPortfolioImageReveal() {
    const mediaEls = document.querySelectorAll('.reveal-media');
    if (!mediaEls.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      mediaEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px 80px 0px', threshold: 0.01 }
    );

    mediaEls.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     7. Botão de Copiar E-mail com Crossfade blur(2px)
     ------------------------------------------------------------------------ */
  function initCopyEmail() {
    const btn = document.getElementById('copyEmailBtn');
    const label = document.getElementById('copyEmailLabel');
    if (!btn || !label) return;

    let resetTimer = null;

    const swapLabel = (text) => {
      label.classList.add('is-swapping');
      setTimeout(() => {
        label.textContent = text;
        label.classList.remove('is-swapping');
      }, 120);
    };

    btn.addEventListener('click', async () => {
      const email = btn.dataset.email;
      if (!email) return;

      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const temp = document.createElement('textarea');
        temp.value = email;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }

      swapLabel('E-mail copiado ✓');
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        swapLabel('Copiar e-mail');
      }, 2200);
    });
  }

  /* ------------------------------------------------------------------------
     8. Horário Local ao Vivo (Santa Helena de Goiás — BRT)
     ------------------------------------------------------------------------ */
  function initLocalClock() {
    const clockEl = document.getElementById('localClock');
    if (!clockEl) return;

    const formatter = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const update = () => {
      clockEl.textContent = `SHGO · ${formatter.format(new Date())} BRT`;
    };

    update();
    setInterval(update, 30000);
  }

  /* Inicialização */
  document.addEventListener('DOMContentLoaded', () => {
    initHeroEntrance();
    initNavigationState();
    initMobileDrawer();
    initSegmentedControls();
    initAccordions();
    initPortfolioImageReveal();
    initCopyEmail();
    initLocalClock();
  });
})();
