function createMinimalGsap() {
  const noop = () => ({
    eventCallback: () => {},
    to: () => {},
    fromTo: () => {},
    from: () => {},
    set: () => {},
    play: () => {},
    pause: () => {},
    restart: () => {},
    then: () => {}
  });

  return {
    to: noop,
    fromTo: noop,
    from: noop,
    set: noop,
    timeline: () => ({
      to: noop,
      fromTo: noop,
      from: noop,
      set: noop,
      play: noop,
      pause: noop,
      restart: noop,
      then: noop,
      eventCallback: noop
    }),
    registerPlugin: () => {},
    utils: {
      toArray: (items) => Array.isArray(items) ? items : []
    }
  };
}

const gsap = window.gsap || createMinimalGsap();
if (!window.gsap) {
  window.gsap = gsap;
}

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
  initLoadingScreen();
  initTheme();
  initNavigation();
  initCountdown();
  initMusicPlayer();
  initScrollAnimations();
  initPwaInstall();
});

/* ==========================================
   1. LOADING SCREEN
   ========================================== */
function initLoadingScreen() {
  const loadingScreen = document.getElementById('loading-screen');
  const envelopeFlap = document.getElementById('envelope-flap');
  const card = document.getElementById('invitation-card');
  const seal = document.getElementById('envelope-seal');
  const shimmer = document.querySelector('.shimmer-overlay');

  if (!loadingScreen || !envelopeFlap || !card) return;

  let isTriggered = false;

  const startEnvelopeAnimation = () => {
    if (isTriggered) return;
    isTriggered = true;

    const loadTimeline = gsap.timeline({
      onComplete: () => {
        // Smooth transition into Hero Section
        gsap.timeline()
          .to(card, {
            scale: 2,
            opacity: 0,
            duration: 1.5,
            ease: 'power2.inOut'
          })
          .to(loadingScreen, {
            opacity: 0,
            duration: 1.5,
            ease: 'power2.inOut',
            onComplete: () => {
              loadingScreen.style.display = 'none';
              triggerHeroAnimations();
            }
          }, '-=1.5');
      }
    });

    // 1. Fade out Wax Seal
    loadTimeline.to(seal, {
      opacity: 0,
      scale: 0.5,
      y: 20,
      duration: 0.7,
      ease: 'power2.in'
    });

    // 2. Open Flap: Rotate top triangle 180 degrees backwards
    loadTimeline.to(envelopeFlap, {
      rotateX: -180,
      duration: 1.5,
      ease: 'power2.inOut'
    }, '+=0.1');

    // 3. Move Flap behind the card (reduce z-index) immediately after flipping past 90 degrees
    loadTimeline.set(envelopeFlap, { zIndex: 5 }, '-=0.7');

    // 4. Slide out invitation card and trigger card particles burst
    loadTimeline.to(card, {
      y: -180,
      scale: 1.05,
      opacity: 1,
      zIndex: 25,
      duration: 1.8,
      ease: 'power3.out',
      onStart: triggerLoadingParticles
    }, '-=0.5');

    // 5. Trigger shimmer glare animation passing over the invitation card
    loadTimeline.to(shimmer, {
      left: '150%',
      duration: 1.2,
      ease: 'power2.inOut'
    }, '-=0.8');

    // 6. Floating motion
    loadTimeline.to(card, {
      y: '-=12',
      duration: 1.2,
      yoyo: true,
      repeat: 1,
      ease: 'sine.inOut'
    }, '-=0.2');
  };

  // Helper to generate floating particles rising from envelope
  function triggerLoadingParticles() {
    const container = document.getElementById('loading-particles');
    if (!container) return;
    
    for (let i = 0; i < 25; i++) {
      const p = document.createElement('div');
      const isPetal = Math.random() > 0.45;
      
      p.className = 'absolute pointer-events-none rounded-full';
      if (isPetal) {
        p.style.background = 'radial-gradient(circle, #F7E7E7 0%, rgba(247,231,231,0) 80%)';
        const size = Math.random() * 8 + 6;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
      } else {
        p.style.background = 'radial-gradient(circle, #D4AF37 0%, rgba(212,175,55,0) 70%)';
        const size = Math.random() * 4 + 2;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
      }
      
      // Center relative to envelope
      p.style.left = '50%';
      p.style.top = '50%';
      container.appendChild(p);

      // Animate rising up and dispersing
      gsap.fromTo(p,
        { scale: 0, opacity: 0, x: (Math.random() - 0.5) * 100, y: 50 },
        {
          scale: 1,
          opacity: 0.8,
          x: (Math.random() - 0.5) * 350,
          y: -180 - Math.random() * 250,
          rotation: Math.random() * 360,
          duration: 2.2 + Math.random() * 1.5,
          ease: 'power2.out',
          onComplete: () => p.remove()
        }
      );
    }
  }

  // Wax seal click triggers immediate open
  seal.addEventListener('click', startEnvelopeAnimation);

  // Run on window load automatically
  window.addEventListener('load', () => {
    setTimeout(startEnvelopeAnimation, 800);
  });

  // Fallback timeout in case load event takes too long
  setTimeout(startEnvelopeAnimation, 4000);
}

/* ==========================================
   2. HERO ENTRANCE ANIMATIONS
   ========================================== */
function triggerHeroAnimations() {
  const tl = gsap.timeline();

  tl.fromTo('#hero-bg', 
    { scale: 1.15, filter: 'brightness(0.3)' },
    { scale: 1.05, filter: 'brightness(0.9)', duration: 2, ease: 'power2.out' }
  );

  tl.fromTo('.floral-frame',
    { opacity: 0, scale: 0.95 },
    { opacity: 0.8, scale: 1, duration: 1.5, ease: 'power1.out' },
    '-=1.5'
  );

  tl.fromTo('#home p:first-child',
    { opacity: 0, y: -20 },
    { opacity: 0.9, y: 0, duration: 0.8, ease: 'back.out(1.7)' },
    '-=0.8'
  );

  tl.fromTo(['#hero-title-1', '#hero-title-2', '#home span'],
    { opacity: 0, y: 40, scale: 0.9 },
    { opacity: 1, y: 0, scale: 1, duration: 1.2, stagger: 0.2, ease: 'power3.out' },
    '-=0.5'
  );

  tl.fromTo('#hero-subtitle',
    { opacity: 0 },
    { opacity: 0.95, duration: 0.8 },
    '-=0.6'
  );

  tl.fromTo('#countdown',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
    '-=0.4'
  );
}

/* ==========================================
   3. THEME TOGGLER (DARK / LIGHT MODE)
   ========================================== */
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  const root = document.documentElement;

  // Read saved preference or system default
  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  themeToggle.addEventListener('click', () => {
    // Elegant transition overlay fade
    const overlay = document.getElementById('transition-overlay');
    
    gsap.set(overlay, { transformOrigin: 'top center', scaleY: 0, y: '100%' });
    
    gsap.timeline()
      .to(overlay, {
        y: '0%',
        duration: 0.4,
        ease: 'power2.inOut',
        onComplete: () => {
          // Toggle dark class
          root.classList.toggle('dark');
          const isDark = root.classList.contains('dark');
          localStorage.setItem('theme', isDark ? 'dark' : 'light');
        }
      })
      .to(overlay, {
        y: '-100%',
        duration: 0.4,
        ease: 'power2.inOut',
        delay: 0.1
      });
  });
}

/* ==========================================
   4. NAVIGATION & MOBILE MENU
   ========================================== */
function initNavigation() {
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const sections = document.querySelectorAll('section');

  // Sticky Navbar on Scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('py-2', 'shadow-md');
      navbar.classList.remove('py-4');
    } else {
      navbar.classList.remove('py-2', 'shadow-md');
      navbar.classList.add('py-4');
    }

    // Scroll Spy active highlighting
    let current = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop - 150) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('text-gold');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('text-gold');
      }
    });
  });

  // Mobile Menu Toggle
  let menuOpen = false;
  menuToggle.addEventListener('click', () => {
    menuOpen = !menuOpen;
    if (menuOpen) {
      // Toggle hamburger icon
      menuToggle.innerHTML = '<i class="fa-solid fa-xmark text-xl"></i>';
      mobileMenu.classList.remove('translate-x-full');
      // Blur main wrapper elements
      document.body.style.overflow = 'hidden';
    } else {
      menuToggle.innerHTML = '<i class="fa-solid fa-bars text-xl"></i>';
      mobileMenu.classList.add('translate-x-full');
      document.body.style.overflow = '';
    }
  });

  // Close Mobile Menu on link clicks
  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => {
      menuOpen = false;
      menuToggle.innerHTML = '<i class="fa-solid fa-bars text-xl"></i>';
      mobileMenu.classList.add('translate-x-full');
      document.body.style.overflow = '';
    });
  });
}

/* ==========================================
   5. COUNTDOWN TIMER
   ========================================== */
function initCountdown() {
  // Wedding Date: 30 July 2026 09:30 AM
  const weddingDate = new Date('July 30, 2026 09:30:00').getTime();

  const daysVal = document.getElementById('days');
  const hoursVal = document.getElementById('hours');
  const minutesVal = document.getElementById('minutes');
  const secondsVal = document.getElementById('seconds');

  function updateTimer() {
    const now = new Date().getTime();
    const difference = weddingDate - now;

    if (difference <= 0) {
      clearInterval(timerInterval);
      if (daysVal) daysVal.innerText = '00';
      if (hoursVal) hoursVal.innerText = '00';
      if (minutesVal) minutesVal.innerText = '00';
      if (secondsVal) secondsVal.innerText = '00';
      return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    // Smoothly animate transition values
    if (daysVal && daysVal.innerText !== String(days).padStart(2, '0')) {
      animateNumberChange(daysVal, days);
    }
    if (hoursVal && hoursVal.innerText !== String(hours).padStart(2, '0')) {
      animateNumberChange(hoursVal, hours);
    }
    if (minutesVal && minutesVal.innerText !== String(minutes).padStart(2, '0')) {
      animateNumberChange(minutesVal, minutes);
    }
    if (secondsVal && secondsVal.innerText !== String(seconds).padStart(2, '0')) {
      animateNumberChange(secondsVal, seconds);
    }
  }

  function animateNumberChange(element, value) {
    const formatted = String(value).padStart(2, '0');
    gsap.fromTo(element, 
      { scale: 0.8, opacity: 0.5 },
      { scale: 1, opacity: 1, duration: 0.3, onStart: () => { element.innerText = formatted; } }
    );
  }

  updateTimer(); // Initial call
  const timerInterval = setInterval(updateTimer, 1000);
}

/* ==========================================
   6. MUSIC PLAYER CONTROL
   ========================================== */
function initMusicPlayer() {
  const audio = document.getElementById('bg-audio');
  const toggleBtn = document.getElementById('music-toggle-btn');
  const volumeSlider = document.getElementById('music-volume');
  const eq = document.getElementById('audio-eq');

  if (!audio || !toggleBtn) return;

  // Set initial volume
  audio.volume = volumeSlider ? volumeSlider.value : 0.5;

  let isPlaying = false;

  function togglePlay() {
    if (isPlaying) {
      audio.pause();
      toggleBtn.innerHTML = '<i class="fa-solid fa-play ml-0.5"></i>';
      if (eq) eq.classList.add('hidden');
    } else {
      audio.play().then(() => {
        toggleBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
        if (eq) eq.classList.remove('hidden');
      }).catch(err => {
        console.warn("Autoplay block by browser policy. Interaction needed.", err);
      });
    }
    isPlaying = !isPlaying;
  }

  toggleBtn.addEventListener('click', togglePlay);

  if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
      audio.volume = e.target.value;
    });
  }

  // Attempt Autoplay on first click/scroll
  const triggerAutoplay = () => {
    if (!isPlaying) {
      togglePlay();
    }
    document.removeEventListener('click', triggerAutoplay);
    document.removeEventListener('scroll', triggerAutoplay);
  };
  document.addEventListener('click', triggerAutoplay);
  document.addEventListener('scroll', triggerAutoplay);
}

/* ==========================================
   7. GSAP & SCROLLTRIGGER ANIMATIONS
   ========================================== */
function initScrollAnimations() {
  gsap.registerPlugin(ScrollTrigger);

  // Parallax Effect on Hero Background Image
  gsap.to('#hero-bg', {
    yPercent: 15,
    ease: 'none',
    scrollTrigger: {
      trigger: '#home',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  // Soft Floating Gold Dust Particle System
  const container = document.getElementById('particles-container');
  if (container) {
    const particleCount = window.innerWidth < 768 ? 15 : 35;
    for (let i = 0; i < particleCount; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const size = Math.random() * 6 + 2;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${Math.random() * 100}vw`;
      p.style.top = `${Math.random() * 100 + 100}vh`; // Start below viewport
      p.style.animationDelay = `${Math.random() * 10}s`;
      p.style.animationDuration = `${Math.random() * 10 + 10}s`;
      container.appendChild(p);
    }
  }

  // Reveal Animations: Story Cards
  gsap.utils.toArray('.story-item').forEach((item) => {
    const imgPanel = item.querySelector('.glass-panel');
    const textPanel = item.querySelector('div:last-child');
    const marker = item.querySelector('.absolute');

    // Slide-in for images
    gsap.from(imgPanel, {
      opacity: 0,
      x: item.classList.contains('md:flex-row-reverse') ? 100 : -100,
      duration: 1.2,
      scrollTrigger: {
        trigger: item,
        start: 'top 80%',
        toggleActions: 'play none none none'
      }
    });

    // Fade-in for text panels
    gsap.from(textPanel, {
      opacity: 0,
      y: 40,
      duration: 1,
      delay: 0.3,
      scrollTrigger: {
        trigger: item,
        start: 'top 80%',
        toggleActions: 'play none none none'
      }
    });

    // Animate timeline nodes
    if (marker) {
      gsap.from(marker, {
        scale: 0,
        opacity: 0,
        duration: 0.6,
        scrollTrigger: {
          trigger: item,
          start: 'top 75%'
        }
      });
    }
  });

  // Reveal Animations: Wedding details cards
  gsap.from('.detail-card', {
    opacity: 0,
    y: 60,
    stagger: 0.2,
    duration: 1,
    scrollTrigger: {
      trigger: '#details',
      start: 'top 75%'
    }
  });

  // Animated Schedule progress line fill
  gsap.to('#timeline-progress-line', {
    height: '100%',
    ease: 'none',
    scrollTrigger: {
      trigger: '#timeline',
      start: 'top 40%',
      end: 'bottom 60%',
      scrub: true
    }
  });

  // Reveal Schedule items
  gsap.utils.toArray('.timeline-row').forEach((row) => {
    const node = row.querySelector('.absolute');
    const content = row.querySelector('div:last-child');

    gsap.from(node, {
      scale: 0.2,
      opacity: 0,
      scrollTrigger: {
        trigger: row,
        start: 'top 85%',
        toggleActions: 'play none none none'
      }
    });

    gsap.from(content, {
      opacity: 0,
      x: 30,
      duration: 0.8,
      scrollTrigger: {
        trigger: row,
        start: 'top 85%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Family cards reveal
  gsap.from('.family-card', {
    opacity: 0,
    scale: 0.95,
    stagger: 0.2,
    duration: 1,
    scrollTrigger: {
      trigger: '#family',
      start: 'top 75%'
    }
  });

  // Scroll to Top Button Visibility
  const scrollBtn = document.getElementById('scroll-to-top');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      scrollBtn.classList.remove('opacity-0', 'pointer-events-none');
      scrollBtn.classList.add('opacity-100');
    } else {
      scrollBtn.classList.add('opacity-0', 'pointer-events-none');
      scrollBtn.classList.remove('opacity-100');
    }
  });

  scrollBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ==========================================
   8. PWA INSTALL PROMPT
   ========================================== */
function initPwaInstall() {
  const pwaBanner = document.getElementById('pwa-install-banner');
  const closeBtn = document.getElementById('close-pwa-banner');
  const installBtn = document.getElementById('btn-install-pwa');
  let deferredPrompt;

  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent default Chrome 67- prompt
    e.preventDefault();
    // Stash the event so it can be triggered later.
    deferredPrompt = e;
    // Show install banner
    if (pwaBanner) {
      pwaBanner.classList.remove('hidden');
      pwaBanner.classList.add('flex');
    }
  });

  if (closeBtn && pwaBanner) {
    closeBtn.addEventListener('click', () => {
      pwaBanner.classList.remove('flex');
      pwaBanner.classList.add('hidden');
    });
  }

  if (installBtn) {
    installBtn.addEventListener('click', () => {
      if (!deferredPrompt) return;
      // Show prompt
      deferredPrompt.prompt();
      // Wait for response
      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the PWA install prompt');
        } else {
          console.log('User dismissed the PWA install prompt');
        }
        deferredPrompt = null;
        if (pwaBanner) {
          pwaBanner.classList.remove('flex');
          pwaBanner.classList.add('hidden');
        }
      });
    });
  }

  // Hide banner if app is already installed
  window.addEventListener('appinstalled', () => {
    console.log('PWA was installed successfully');
    if (pwaBanner) {
      pwaBanner.classList.remove('flex');
      pwaBanner.classList.add('hidden');
    }
  });
}
