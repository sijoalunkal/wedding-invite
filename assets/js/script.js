/* ── HEADER SCROLL + ACTIVE NAV ── */
const sections = ['hero','sec-couple','sec-countdown','sec-events','sec-gallery','sec-wishes'];
const navLinks = document.querySelectorAll('.nav-btn');

window.addEventListener('scroll', () => {
  document.getElementById('site-header').classList.toggle('scrolled', window.scrollY > 40);

  let current = '';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if(el && el.getBoundingClientRect().top <= 80) current = id;
  });
  navLinks.forEach(a => {
    const href = a.getAttribute('href').replace('#','');
    a.classList.toggle('active', href === current || (current === 'hero' && href === 'hero'));
  });

  const bg = document.getElementById('hero-bg');
  if(bg) bg.style.transform = 'translateY(' + (window.scrollY * 0.35) + 'px)';
}, {passive:true});

/* ── COUNTDOWN ── */
const TARGET = new Date('2026-08-22T10:30:00+05:30').getTime();
function pad(n){return String(n).padStart(2,'0')}
function tick(){
  const diff = TARGET - Date.now();
  if(diff<=0){['days','hours','mins','secs'].forEach(k=>document.getElementById('cd-'+k).textContent='00');return}
  document.getElementById('cd-days').textContent  = pad(Math.floor(diff/86400000));
  document.getElementById('cd-hours').textContent = pad(Math.floor((diff%86400000)/3600000));
  document.getElementById('cd-mins').textContent  = pad(Math.floor((diff%3600000)/60000));
  document.getElementById('cd-secs').textContent  = pad(Math.floor((diff%60000)/1000));
}
tick(); setInterval(tick,1000);

/* ── WISHES REMOVED IN FAVOR OF STATIC GRATITUDE CARD ── */

/* ── SCROLL REVEAL (INTERSECTION OBSERVER) ── */
// Prepare existing elements for reveal animation
document.querySelectorAll('.tl-item, .event-card, .transport-card, .hotel-row').forEach(el => {
  el.classList.add('scroll-reveal');
});

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  });
}, {
  root: null,
  rootMargin: '0px 0px -8% 0px',
  threshold: 0.05
});

// Observe statically defined scroll reveal elements
document.querySelectorAll('.scroll-reveal').forEach(el => {
  revealObserver.observe(el);
});

// Automated screenshot / crawler fallback (reveal immediately in headless/automated environments)
if (navigator.webdriver || navigator.userAgent.toLowerCase().includes('prerender') || navigator.userAgent.toLowerCase().includes('headless') || navigator.userAgent.toLowerCase().includes('puppeteer')) {
  setTimeout(() => {
    document.querySelectorAll('.scroll-reveal').forEach(el => {
      el.classList.add('revealed');
    });
  }, 500);
}

/* ── STATIC GRATITUDE CARD RENDERED VIA HTML ── */

/* ── MUSIC ── */
const music = document.getElementById('bg-music');
const btn   = document.getElementById('music-btn');
let playing = false;

function setMusicState(on) {
  playing = on;
  document.getElementById('icon-play').style.display  = on ? 'none'  : 'block';
  document.getElementById('icon-pause').style.display = on ? 'block' : 'none';
  btn.classList.toggle('playing', on);
  btn.title = on ? 'Pause music' : 'Play music';
}

function toggleMusic() {
  if (playing) {
    music.pause();
    setMusicState(false);
  } else {
    music.play().then(() => setMusicState(true)).catch(() => {});
  }
}

const interactionEvents = ['click', 'touchstart', 'mousedown', 'keydown', 'pointerdown'];

function startOnInteraction() {
  if (!playing) {
    music.volume = 0.45;
    music.play().then(() => {
      setMusicState(true);
      interactionEvents.forEach(e =>
        document.removeEventListener(e, startOnInteraction));
    }).catch((err) => {
      console.log("Autoplay blocked, waiting for interaction", err);
    });
  }
}
interactionEvents.forEach(e =>
  document.addEventListener(e, startOnInteraction, {passive: true}));

function openInvitation() {
  // Try playing music (guaranteed to succeed here as this is a user click gesture)
  music.volume = 0.45;
  music.play().then(() => {
    setMusicState(true);
  }).catch((err) => {
    console.error("Audio playback error:", err);
  });

  // Clean up interaction events
  interactionEvents.forEach(e =>
    document.removeEventListener(e, startOnInteraction));

  // Fade out loader
  const loader = document.getElementById('page-loader');
  if (loader) {
    loader.classList.add('fade-out');
    setTimeout(() => {
      loader.remove();
      initConfettiCannon();
    }, 800);
  } else {
    initConfettiCannon();
  }
}

window.addEventListener('load', () => {
  // Try autoplaying right away (might be blocked, which is fine)
  music.volume = 0.45;
  music.play().then(() => setMusicState(true)).catch(() => {});
  
  // Transition the loading state to show "Open Invitation" CTA
  setTimeout(() => {
    const bar = document.getElementById('loader-bar-wrap');
    const status = document.getElementById('loader-status');
    const openBtn = document.getElementById('open-invitation-btn');
    
    if (bar) bar.style.display = 'none';
    if (status) {
      status.innerText = "You are cordially invited";
      status.style.color = "var(--gold)";
    }
    if (openBtn) {
      openBtn.style.display = 'inline-block';
    }
  }, 600);
});

/* ── PREMIUM CONFETTI CANNON ON ENTRY ── */
function initConfettiCannon() {
  const canvas = document.createElement('canvas');
  canvas.id = 'confetti-canvas';
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }, { passive: true });

  const colors = [
    'rgba(175, 198, 225, 0.95)',  // Soft Ice Blue (#afc6e1)
    'rgba(215, 158, 114, 0.95)',  // Terracotta / Warm Gold (#d79e72)
    'rgba(55, 91, 129, 0.9)',      // Dark Slate Blue (#375b81)
    'rgba(246, 232, 214, 0.95)',  // Light Warm Cream (#f6e8d6)
    'rgba(235, 201, 164, 0.95)'   // Champagne / Peach (#ebc9a4)
  ];

  const particles = [];
  const isMobile = width < 768;
  const duration = 3000; // 3 seconds shooting duration
  const endTime = Date.now() + duration;

  function spawnCannonParticle(side) {
    const isLeft = side === 'left';
    // Launch from the middle-left and middle-right edges of the screen (y = height * 0.5)
    const x = isLeft ? -10 : width + 10;
    const y = height * 0.5;

    // Angle of launch (Left: shoots up & right, Right: shoots up & left)
    // Left: average angle is -60 deg (30 deg to the right of vertical) with 55 deg spread
    // Right: average angle is -120 deg (30 deg to the left of vertical) with 55 deg spread
    const spread = 55 * Math.PI / 180;
    const baseAngle = isLeft ? -60 * Math.PI / 180 : -120 * Math.PI / 180;
    const angle = baseAngle + (Math.random() * spread - spread / 2);

    // Launch speed (high starting velocity)
    const speed = isMobile ? (Math.random() * 6 + 12) : (Math.random() * 12 + 18);

    const shapeRand = Math.random();
    let shape = 'rect';
    if (isMobile) {
      if (shapeRand > 0.6) shape = 'circle';
    } else {
      if (shapeRand > 0.7) shape = 'circle';
      else if (shapeRand > 0.45) shape = 'triangle';
    }

    return {
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: Math.random() * 5 + 3,
      w: Math.random() * 8 + 6,
      h: Math.random() * 6 + 4,
      shape: shape,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: Math.random() * 0.08 - 0.04,
      tiltAngle: Math.random() * Math.PI,
      tiltAngleSpeed: Math.random() * 0.05 + 0.02,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: Math.random() * 0.02 + 0.01,
      gravity: isMobile ? 0.16 : 0.25, // Soft gravitational pull
      drag: isMobile ? 0.98 : 0.975   // Friction deceleration
    };
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Continuously stream particles during the 3-second duration
    if (Date.now() < endTime) {
      // Spawn 1 particle per side per frame (or throttled on mobile to save GPU cycles)
      const spawnChance = isMobile ? 0.65 : 1.0;
      if (Math.random() < spawnChance) {
        particles.push(spawnCannonParticle('left'));
        particles.push(spawnCannonParticle('right'));
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];

      // Physics update
      p.vy += p.gravity;
      p.vx *= p.drag;
      p.vy *= p.drag;

      p.wobble += p.wobbleSpeed;
      const wind = p.vy > 0 ? Math.sin(p.wobble) * 0.4 : 0;
      p.x += p.vx + wind;
      p.y += p.vy;

      p.rotation += p.rotationSpeed;
      p.tiltAngle += p.tiltAngleSpeed;

      // Draw particle
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.scale(1, Math.sin(p.tiltAngle));
      ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else if (p.shape === 'triangle') {
        ctx.beginPath();
        ctx.moveTo(0, -p.r);
        ctx.lineTo(p.r, p.r);
        ctx.lineTo(-p.r, p.r);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.restore();

      // Remove off-screen particles
      if (p.y > height + 30 || p.x < -30 || p.x > width + 30) {
        particles.splice(i, 1);
      }
    }

    // Continue loop if there are still active particles OR we are still spawning
    if (particles.length > 0 || Date.now() < endTime) {
      requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, width, height);
      canvas.remove();
    }
  }

  draw();
}
