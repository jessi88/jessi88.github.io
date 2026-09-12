(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  document.documentElement.classList.add('js');

  // Page fade / pixel transition.
  requestAnimationFrame(() => document.body.classList.add('page-ready'));

  document.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    const isInternal = href && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('http') && !link.hasAttribute('target');
    if (!isInternal || prefersReduced) return;
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      document.body.classList.add('page-leaving');
      window.setTimeout(() => { window.location.href = href; }, 300);
    });
  });

  // Custom mouse follower — intentionally desktop only.
  if (finePointer && !prefersReduced) {
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    if (dot && ring) {
      let mx = -100, my = -100, rx = -100, ry = -100;
      window.addEventListener('mousemove', (event) => {
        mx = event.clientX; my = event.clientY;
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      });
      const loop = () => {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        requestAnimationFrame(loop);
      };
      loop();
      document.querySelectorAll('a, button, iframe, .identity-card, .experience-item').forEach((el) => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-active'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
      });
    }
  }

  // Home page: a lightweight numerical-field inspired particle canvas.
  const canvas = document.querySelector('#math-canvas');
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    const stage = canvas.parentElement;
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pointerX = 0.5, pointerY = 0.5;
    const points = Array.from({ length: 36 }, (_, i) => ({
      angle: (i / 36) * Math.PI * 2,
      radius: 0.16 + (i % 9) * 0.035,
      speed: 0.00016 + (i % 7) * 0.000018,
      wobble: 0.8 + (i % 5) * 0.23,
    }));

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    new ResizeObserver(resize).observe(stage);

    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      pointerX = (e.clientX - r.left) / r.width;
      pointerY = (e.clientY - r.top) / r.height;
    });
    stage.addEventListener('pointerleave', () => { pointerX = pointerY = 0.5; });

    const draw = (time) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * (0.5 + (pointerX - 0.5) * 0.06);
      const cy = h * (0.5 + (pointerY - 0.5) * 0.06);
      const scale = Math.min(w, h);

      points.forEach((p, i) => {
        const a = p.angle + time * p.speed;
        const distortion = 1 + Math.sin(a * 3 + time * 0.0008) * 0.14 * p.wobble;
        const x = cx + Math.cos(a) * p.radius * scale * distortion * 1.25;
        const y = cy + Math.sin(a * 1.15) * p.radius * scale * 0.82;
        const size = i % 8 === 0 ? 3.4 : 1.6;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = i % 8 === 0 ? 'rgba(255,107,74,.92)' : i % 5 === 0 ? 'rgba(53,87,244,.72)' : 'rgba(23,23,23,.42)';
        ctx.fill();

        if (i % 3 === 0) {
          const j = (i + 5) % points.length;
          const q = points[j];
          const b = q.angle + time * q.speed;
          const qx = cx + Math.cos(b) * q.radius * scale * 1.25;
          const qy = cy + Math.sin(b * 1.15) * q.radius * scale * 0.82;
          ctx.beginPath();
          ctx.moveTo(x, y); ctx.lineTo(qx, qy);
          ctx.strokeStyle = 'rgba(23,23,23,.08)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  // Horizontal rail: mouse wheel maps to horizontal motion on desktop.
  document.querySelectorAll('.projects-rail').forEach((rail) => {
    rail.addEventListener('wheel', (event) => {
      if (window.innerWidth < 960 || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      if (rail.scrollWidth <= rail.clientWidth) return;
      event.preventDefault();
      rail.scrollLeft += event.deltaY * 0.9;
    }, { passive: false });
  });
})();
