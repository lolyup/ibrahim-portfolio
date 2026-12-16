import { initHeroVoronoi } from './hero-voronoi';

let activeCleanup: (() => void) | null = null;

function mountPage() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const yearEl = document.querySelector<HTMLElement>('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Print handler on /resume
  const printBtn = document.querySelector<HTMLButtonElement>('#print-resume');
  if (printBtn) {
    printBtn.onclick = () => window.print();
  }

  // Copy-email handler in footer (works on all pages including subpages)
  const copyBtns = [...document.querySelectorAll<HTMLElement>('[data-copy-email]')];
  const copyStatus = document.querySelector<HTMLElement>('#copy-email-status');
  let copyTimer = 0;
  copyBtns.forEach(el => {
    el.onclick = () => {
      const addr = el.dataset.copyEmail;
      if (!addr) return;
      const done = () => {
        if (el.tagName === 'BUTTON') el.textContent = 'Copied!';
        if (copyStatus) copyStatus.textContent = 'Copied to clipboard';
        clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          if (el.tagName === 'BUTTON') el.textContent = 'Copy email';
          if (copyStatus) copyStatus.textContent = '';
        }, 2200);
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(addr).then(done).catch(() => {
          const ta = document.createElement('textarea');
          ta.value = addr;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
          done();
        });
      } else {
        done();
      }
    };
  });

  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero) return;

  const cleanups: Array<() => void> = [];

  // Opening intro title wipe: runs once per browser session so View Transitions back from /resume stay snappy
  const intro = document.querySelector<HTMLElement>('.intro-screen');
  const introAnimations: Animation[] = [];
  let introTimer: number | undefined;
  const cancelIntro = () => {
    clearTimeout(introTimer);
    introAnimations.forEach(a => a.cancel());
    if (intro) {
      intro.style.willChange = 'auto';
      intro.hidden = true;
    }
  };

  let playedIntro = false;
  try {
    playedIntro = sessionStorage.getItem('ih-intro-played') === '1';
  } catch {
    playedIntro = false;
  }

  if (intro && intro.animate && !playedIntro) {
    try {
      sessionStorage.setItem('ih-intro-played', '1');
    } catch {
      // ignore storage errors
    }
    intro.hidden = false;
    intro.querySelectorAll<HTMLElement>('.intro-name span').forEach((line, i) => {
      introAnimations.push(
        line.animate(
          [
            { transform: `translateX(${i ? 55 : -55}px)`, opacity: 0 },
            { transform: 'translateX(0)', opacity: 1 }
          ],
          { duration: 550, delay: i * 80, fill: 'both', easing: 'cubic-bezier(.16,1,.3,1)' }
        )
      );
    });
    const rule = intro.querySelector<HTMLElement>('.intro-rule');
    if (rule) {
      introAnimations.push(
        rule.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
          duration: 650,
          fill: 'both',
          easing: 'cubic-bezier(.65,0,.35,1)'
        })
      );
    }
    introTimer = window.setTimeout(() => {
      const exit = intro.animate(
        [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }],
        { duration: 650, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' }
      );
      introAnimations.push(exit);
      exit.finished.then(cancelIntro).catch(() => {});
      document.querySelectorAll<HTMLElement>('h1 > span, .hero-tagline').forEach((line, i) => {
        line.animate(
          [
            { transform: `translateY(${45 + i * 14}px)`, opacity: 0.15 },
            { transform: 'translateY(0)', opacity: 1 }
          ],
          { duration: 850, delay: i * 90, easing: 'cubic-bezier(.16,1,.3,1)' }
        );
      });
    }, 700);
    cleanups.push(cancelIntro);
  }

  // Batched scroll progress + parallax
  const progress = document.querySelector<HTMLElement>('.scroll-progress');
  const first = document.querySelector<HTMLElement>('.name-first');
  const lastName = document.querySelector<HTMLElement>('.name-last');
  const artItems = [...document.querySelectorAll<HTMLElement>('.project-art')].map(art => ({
    art,
    project: art.closest<HTMLElement>('.project'),
    lastVal: ''
  }));
  let scrollDirty = true;

  function updateScroll() {
    const vh = innerHeight;
    const total = document.documentElement.scrollHeight - vh;
    const ratio = total > 0 ? scrollY / total : 0;
    const travel = Math.min(scrollY, vh) * (innerWidth <= 700 ? 0.04 : 0.12);

    const updates: Array<[HTMLElement, string]> = [];
    for (let i = 0; i < artItems.length; i++) {
      const item = artItems[i];
      if (!item.project || item.project.hidden) continue;
      const rect = item.art.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < vh) {
        const val = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height))).toFixed(4);
        if (val !== item.lastVal) {
          item.lastVal = val;
          updates.push([item.art, val]);
        }
      }
    }

    if (progress) progress.style.transform = `scaleX(${ratio})`;
    if (first) first.style.transform = `translate3d(${-travel}px,0,0)`;
    if (lastName) lastName.style.transform = `translate3d(${travel}px,0,0)`;
    for (let i = 0; i < updates.length; i++) {
      updates[i][0].style.setProperty('--travel', updates[i][1]);
    }
    scrollDirty = false;
  }

  // Mobile/touch scroll-triggered artwork animations (.is-inview)
  const artObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle('is-inview', entry.isIntersecting);
      });
    },
    { threshold: 0.5 }
  );
  artItems.forEach(item => artObserver.observe(item.art));
  cleanups.push(() => artObserver.disconnect());

  function refreshInView() {
    const vh = innerHeight;
    artItems.forEach(item => {
      if (!item.project || item.project.hidden) {
        item.art.classList.remove('is-inview');
        return;
      }
      const rect = item.art.getBoundingClientRect();
      const visH = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
      item.art.classList.toggle('is-inview', rect.height > 0 && visH >= rect.height * 0.5);
    });
  }

  // Project filtering with batched FLIP continuity
  let filterAnimations: Animation[] = [];
  const grid = document.querySelector<HTMLElement>('.project-grid');
  const projects = [...document.querySelectorAll<HTMLElement>('.project')];
  const craftCard = document.querySelector<HTMLElement>('.site-craft-card');
  const filters = [...document.querySelectorAll<HTMLButtonElement>('.filter')];
  const countEl = document.querySelector<HTMLElement>('.project-count');

  for (const button of filters) {
    button.addEventListener('click', () => {
      filterAnimations.forEach(a => a.cancel());
      filterAnimations = [];
      const previous = new Map(projects.filter(p => !p.hidden).map(p => [p, p.getBoundingClientRect()]));
      let count = 0;
      filters.forEach(item => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      const targetFilter = button.dataset.filter ?? 'all';
      if (grid) grid.dataset.filter = targetFilter;
      if (craftCard) craftCard.hidden = targetFilter === 'commission' || targetFilter === 'research';
      projects.forEach(project => {
        project.hidden = targetFilter !== 'all' && targetFilter !== project.dataset.category;
        if (!project.hidden) count++;
      });
      const afterRects = new Map(projects.filter(p => !p.hidden).map(p => [p, p.getBoundingClientRect()]));
      projects.forEach(project => {
        if (project.hidden || !project.animate) return;
        const before = previous.get(project);
        const after = afterRects.get(project);
        if (!after) return;
        filterAnimations.push(
          project.animate(
            [
              {
                transform: before ? `translate(${before.left - after.left}px,${before.top - after.top}px)` : 'translateY(12px)',
                opacity: before ? 1 : 0.3
              },
              { transform: 'translate(0,0)', opacity: 1 }
            ],
            { duration: 350, easing: 'cubic-bezier(.16,1,.3,1)' }
          )
        );
      });
      if (countEl) countEl.textContent = `${count} project${count === 1 ? '' : 's'}`;
      updateScroll();
      refreshInView();
    });
  }

  // Desktop 8-dot difference-blend pointer trail
  const trail = document.querySelector<HTMLElement>('.cursor-trail');
  const trailDots = trail ? [...trail.children] as HTMLElement[] : [];
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  let trailMouse = { x: 0, y: 0, active: false };
  let points = trailDots.map(() => ({ x: 0, y: 0 }));
  let trailFrame = 0;

  function tickTrail() {
    trailFrame = 0;
    if (!trailMouse.active || !finePointer.matches) return;
    let x = trailMouse.x;
    let y = trailMouse.y;
    let maxDelta = 0;
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const dx = x - p.x;
      const dy = y - p.y;
      p.x += dx * 0.36;
      p.y += dy * 0.36;
      const absD = Math.abs(dx) + Math.abs(dy);
      if (absD > maxDelta) maxDelta = absD;
      const scale = 1 - i * 0.085;
      const dot = trailDots[i];
      dot.style.transform = `translate3d(${p.x - 5}px,${p.y - 5}px,0) scale(${scale})`;
      dot.style.opacity = String(0.85 - i * 0.08);
      x = p.x;
      y = p.y;
    }
    if (maxDelta >= 0.15 && !document.hidden) {
      trailFrame = requestAnimationFrame(tickTrail);
    }
  }

  const onTrailMove = (event: PointerEvent) => {
    if (!trail || !finePointer.matches || event.pointerType === 'touch') return;
    if (!trailMouse.active) points = trailDots.map(() => ({ x: event.clientX, y: event.clientY }));
    trailMouse = { x: event.clientX, y: event.clientY, active: true };
    trail.hidden = false;
    if (!trailFrame) trailFrame = requestAnimationFrame(tickTrail);
  };

  const onTrailLeave = () => {
    trailMouse.active = false;
    if (trailFrame) cancelAnimationFrame(trailFrame);
    trailFrame = 0;
    trailDots.forEach(dot => {
      dot.style.opacity = '0';
    });
  };

  addEventListener('pointermove', onTrailMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onTrailLeave);
  cleanups.push(() => {
    removeEventListener('pointermove', onTrailMove);
    document.documentElement.removeEventListener('pointerleave', onTrailLeave);
    if (trailFrame) cancelAnimationFrame(trailFrame);
  });

  // Scroll listener
  let scrollRaf = 0;
  const onScroll = () => {
    scrollDirty = true;
    if (!scrollRaf) {
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        updateScroll();
      });
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  cleanups.push(() => {
    removeEventListener('scroll', onScroll);
    if (scrollRaf) cancelAnimationFrame(scrollRaf);
  });

  // Mobile bottom bar active-section tracking
  const mobileLinks = [...document.querySelectorAll<HTMLAnchorElement>('.mobile-bar a[data-section]')];
  if (mobileLinks.length) {
    const sectionIds = mobileLinks.map(link => link.dataset.section!).filter(Boolean);
    const setActiveSection = (id: string | null) => {
      mobileLinks.forEach(link => {
        if (id && link.dataset.section === id) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };
    const sectionObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-30% 0px -55% 0px' }
    );
    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
    const heroBarObserver = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) setActiveSection(null);
      },
      { threshold: 0.5 }
    );
    heroBarObserver.observe(hero);
    cleanups.push(() => {
      sectionObserver.disconnect();
      heroBarObserver.disconnect();
    });
  }

  // Initialize interactive Voronoi site-selection hero
  const cleanupHero = initHeroVoronoi(() => {
    if (scrollDirty) updateScroll();
  });
  cleanups.push(cleanupHero);

  updateScroll();

  activeCleanup = () => {
    cleanups.forEach(fn => fn());
  };
}

document.addEventListener('astro:page-load', mountPage);
document.addEventListener('astro:before-swap', () => {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
});
