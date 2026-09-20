(() => {
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const finePointer = window.matchMedia("(pointer: fine)").matches;

  document.documentElement.classList.add("js");

  // =========================
  // PAGE TRANSITION
  // =========================

  requestAnimationFrame(() => {
    document.body.classList.add("page-ready");
  });

  document.querySelectorAll("a[href]").forEach((link) => {
    const href = link.getAttribute("href");

    const isInternal =
      href &&
      !href.startsWith("#") &&
      !href.startsWith("mailto:") &&
      !href.startsWith("http") &&
      !link.hasAttribute("target");

    if (!isInternal || prefersReduced) return;

    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      event.preventDefault();

      document.body.classList.add("page-leaving");

      window.setTimeout(() => {
        window.location.href = href;
      }, 300);
    });
  });

  // =========================
  // CUSTOM CURSOR
  // =========================

  if (finePointer && !prefersReduced) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");

    if (dot && ring) {
      let mx = -100;
      let my = -100;

      let rx = -100;
      let ry = -100;

      window.addEventListener("mousemove", (event) => {
        mx = event.clientX;
        my = event.clientY;

        dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      });

      const cursorLoop = () => {
        // Higher value = faster following.
        rx += (mx - rx) * 0.7;
        ry += (my - ry) * 0.7;

        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;

        requestAnimationFrame(cursorLoop);
      };

      cursorLoop();

      document
        .querySelectorAll("a, button, iframe, .identity-card, .experience-item")
        .forEach((el) => {
          el.addEventListener("mouseenter", () => {
            document.body.classList.add("cursor-active");
          });

          el.addEventListener("mouseleave", () => {
            document.body.classList.remove("cursor-active");
          });
        });
    }
  }

  // =========================
  // INTERACTIVE MATH PARTICLES
  // =========================

  const canvas = document.querySelector("#math-canvas");

  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    const stage = canvas.parentElement;

    let w = 0;
    let h = 0;

    let animationTime = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let pointerX = 0.5;
    let pointerY = 0.5;

    // Initial orbital system.
    const points = Array.from({ length: 36 }, (_, i) => ({
      angle: (i / 36) * Math.PI * 2,

      radius: 0.16 + (i % 9) * 0.035,

      speed: 0.00016 + (i % 7) * 0.000018,

      wobble: 0.8 + (i % 5) * 0.23,

      offsetX: 0,
      offsetY: 0,

      vx: 0,
      vy: 0,

      x: 0,
      y: 0,
    }));

    // =========================
    // RESIZE CANVAS
    // =========================

    const resize = () => {
      const rect = stage.getBoundingClientRect();

      w = rect.width;
      h = rect.height;

      canvas.width = Math.max(1, Math.floor(w * dpr));

      canvas.height = Math.max(1, Math.floor(h * dpr));

      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    new ResizeObserver(resize).observe(stage);

    // =========================
    // POINTER MOVEMENT
    // =========================

    stage.addEventListener("pointermove", (event) => {
      const rect = stage.getBoundingClientRect();

      pointerX = (event.clientX - rect.left) / rect.width;

      pointerY = (event.clientY - rect.top) / rect.height;
    });

    stage.addEventListener("pointerleave", () => {
      pointerX = 0.5;
      pointerY = 0.5;
    });

    // =========================
    // ORBIT CALCULATION
    // =========================

    const getBasePosition = (point, time, cx, cy, scale) => {
      const angle = point.angle + time * point.speed;

      const distortion =
        1 + Math.sin(angle * 3 + time * 0.0008) * 0.14 * point.wobble;

      return {
        x: cx + Math.cos(angle) * point.radius * scale * distortion * 1.25,

        y: cy + Math.sin(angle) * point.radius * scale * 0.82,
      };
    };

    // =========================
    // CLICK INTERACTION
    // =========================

    stage.addEventListener("click", (event) => {
      const rect = stage.getBoundingClientRect();

      const clickX = event.clientX - rect.left;

      const clickY = event.clientY - rect.top;

      /*
       * Match the moving orbital
       * center used in draw().
       */
      const cx = w * (0.5 + (pointerX - 0.5) * 0.06);

      const cy = h * (0.5 + (pointerY - 0.5) * 0.06);

      const scale = Math.min(w, h);

      // -------------------------
      // PUSH EXISTING PARTICLES
      // -------------------------

      const pushRadius = 180;

      points.forEach((point) => {
        const dx = point.x - clickX;

        const dy = point.y - clickY;

        const distance = Math.hypot(dx, dy);

        if (distance > 0 && distance < pushRadius) {
          const strength = (1 - distance / pushRadius) * 18;

          point.vx += (dx / distance) * strength;

          point.vy += (dy / distance) * strength;
        }
      });

      // -------------------------
      // FIND CLICKED ORBIT
      // -------------------------

      /*
       * Reverse the elliptical
       * proportions used when
       * drawing the orbit.
       */
      const dx = (clickX - cx) / 1.25;

      const dy = (clickY - cy) / 0.82;

      const clickedAngle = Math.atan2(dy, dx);

      const clickedRadius = Math.min(
        0.47,
        Math.max(0.13, Math.hypot(dx, dy) / scale),
      );

      // -------------------------
      // ADD PERMANENT PARTICLES
      // -------------------------

      const amount = 4;

      for (let i = 0; i < amount; i++) {
        const speed = 0.00015 + Math.random() * 0.00008;

        /*
         * Compensate for elapsed
         * animation time so the
         * new particle starts
         * close to the click.
         */
        const startingAngle = clickedAngle - animationTime * speed;

        points.push({
          angle: startingAngle + (Math.random() - 0.5) * 0.18,

          radius: clickedRadius + (Math.random() - 0.5) * 0.025,

          speed,

          wobble: 0.8 + Math.random() * 1.1,

          offsetX: (Math.random() - 0.5) * 8,

          offsetY: (Math.random() - 0.5) * 8,

          vx: (Math.random() - 0.5) * 1.5,

          vy: (Math.random() - 0.5) * 1.5,

          x: clickX,
          y: clickY,
        });
      }

      // -------------------------
      // LIMIT TOTAL PARTICLES
      // -------------------------

      const MAX_POINTS = 140;

      if (points.length > MAX_POINTS) {
        points.splice(0, points.length - MAX_POINTS);
      }
    });

    // =========================
    // DRAW LOOP
    // =========================

    const draw = (time) => {
      animationTime = time;

      ctx.clearRect(0, 0, w, h);

      /*
       * The whole system moves
       * very slightly toward
       * the pointer.
       */
      const cx = w * (0.5 + (pointerX - 0.5) * 0.06);

      const cy = h * (0.5 + (pointerY - 0.5) * 0.06);

      const scale = Math.min(w, h);

      points.forEach((point, i) => {
        const base = getBasePosition(point, time, cx, cy, scale);

        // -----------------------
        // CLICK PHYSICS
        // -----------------------

        /*
         * Reduce velocity after
         * particles are pushed.
         */
        point.vx *= 0.88;
        point.vy *= 0.88;

        /*
         * Offset gradually decays,
         * bringing each particle
         * back to its orbit.
         */
        point.offsetX = (point.offsetX + point.vx) * 0.93;

        point.offsetY = (point.offsetY + point.vy) * 0.93;

        const x = base.x + point.offsetX;

        const y = base.y + point.offsetY;

        /*
         * Store actual screen
         * position for click
         * collision calculations.
         */
        point.x = x;
        point.y = y;

        // -----------------------
        // PARTICLE
        // -----------------------

        const size = i % 8 === 0 ? 3.4 : 1.6;

        ctx.beginPath();

        ctx.arc(x, y, size, 0, Math.PI * 2);

        ctx.fillStyle =
          i % 8 === 0
            ? "rgba(255,107,74,.92)"
            : i % 5 === 0
              ? "rgba(53,87,244,.72)"
              : "rgba(23,23,23,.42)";

        ctx.fill();

        // -----------------------
        // CONNECTING LINES
        // -----------------------

        if (i % 3 === 0 && points.length > 5) {
          const q = points[(i + 5) % points.length];

          const qBase = getBasePosition(q, time, cx, cy, scale);

          const qx = qBase.x + q.offsetX;

          const qy = qBase.y + q.offsetY;

          ctx.beginPath();

          ctx.moveTo(x, y);

          ctx.lineTo(qx, qy);

          ctx.strokeStyle = "rgba(23,23,23,.08)";

          ctx.lineWidth = 1;

          ctx.stroke();
        }
      });

      requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
  }

  // =========================
  // HORIZONTAL PROJECT RAIL
  // =========================

  document.querySelectorAll(".projects-rail").forEach((rail) => {
    rail.addEventListener(
      "wheel",
      (event) => {
        if (window.innerWidth < 960) return;

        // Keep normal vertical page scrolling
        // when the pointer is over project text.
        if (event.target.closest(".project-slide-copy")) {
          return;
        }

        // Preserve native horizontal scrolling.
        if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
          return;
        }

        if (rail.scrollWidth <= rail.clientWidth) {
          return;
        }

        event.preventDefault();

        rail.scrollLeft += event.deltaY * 0.9;
      },
      {
        passive: false,
      },
    );
  });
})();
