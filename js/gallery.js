// Gallery Section Script
document.addEventListener('DOMContentLoaded', () => {
  initGalleryFilter();
  initLightbox();
});

let currentGalleryList = [];
let currentImageIndex = 0;

/* ==========================================
   1. GALLERY FILTER (CATEGORY TOGGLING)
   ========================================== */
function initGalleryFilter() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      // Toggle active states
      filterButtons.forEach((button) => {
        button.classList.remove('bg-gold', 'text-charcoal', 'shadow-md');
        button.classList.add('text-[var(--text-secondary)]', 'border-gold/30');
      });
      btn.classList.add('bg-gold', 'text-charcoal', 'shadow-md');
      btn.classList.remove('text-[var(--text-secondary)]', 'border-gold/30');

      const filterValue = btn.getAttribute('data-filter');

      // Animate gallery sorting
      galleryItems.forEach((item) => {
        const itemCategory = item.getAttribute('data-category');
        if (filterValue === 'all' || itemCategory === filterValue) {
          gsap.to(item, {
            scale: 1,
            opacity: 1,
            duration: 0.4,
            display: 'block',
            ease: 'power2.out'
          });
        } else {
          gsap.to(item, {
            scale: 0.8,
            opacity: 0,
            duration: 0.3,
            display: 'none',
            ease: 'power2.in'
          });
        }
      });
    });
  });
}

/* ==========================================
   2. LIGHTBOX DIALOG
   ========================================== */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('close-lightbox');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (!lightbox || !lightboxImg) return;

  // Open Lightbox on item click
  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      // Populate current active list based on active filters
      const activeFilter = document.querySelector('.filter-btn.bg-gold').getAttribute('data-filter');
      currentGalleryList = Array.from(galleryItems).filter((el) => {
        return activeFilter === 'all' || el.getAttribute('data-category') === activeFilter;
      });

      currentImageIndex = currentGalleryList.indexOf(item);
      openLightbox();
    });
  });

  function openLightbox() {
    updateLightboxImage();
    lightbox.classList.remove('hidden');
    lightbox.classList.add('flex');
    document.body.style.overflow = 'hidden';

    // GSAP entrance of lightbox image
    gsap.fromTo(lightboxImg, 
      { scale: 0.9, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.4, ease: 'power2.out' }
    );
  }

  function closeLightbox() {
    gsap.to(lightboxImg, {
      scale: 0.95,
      opacity: 0,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        lightbox.classList.add('hidden');
        lightbox.classList.remove('flex');
        document.body.style.overflow = '';
      }
    });
  }

  function updateLightboxImage() {
    const activeItem = currentGalleryList[currentImageIndex];
    if (!activeItem) return;

    const img = activeItem.querySelector('img');
    lightboxImg.src = img.src;
    lightboxCaption.innerText = img.alt || `Photo ${currentImageIndex + 1}`;
  }

  function showNext() {
    currentImageIndex = (currentImageIndex + 1) % currentGalleryList.length;
    gsap.to(lightboxImg, {
      opacity: 0,
      scale: 0.95,
      duration: 0.2,
      onComplete: () => {
        updateLightboxImage();
        gsap.to(lightboxImg, { opacity: 1, scale: 1, duration: 0.3 });
      }
    });
  }

  function showPrev() {
    currentImageIndex = (currentImageIndex - 1 + currentGalleryList.length) % currentGalleryList.length;
    gsap.to(lightboxImg, {
      opacity: 0,
      scale: 0.95,
      duration: 0.2,
      onComplete: () => {
        updateLightboxImage();
        gsap.to(lightboxImg, { opacity: 1, scale: 1, duration: 0.3 });
      }
    });
  }

  // Click Handlers
  closeBtn.addEventListener('click', closeLightbox);
  nextBtn.addEventListener('click', showNext);
  prevBtn.addEventListener('click', showPrev);

  // Close lightbox on clicking backdrop area
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('hidden')) return;

    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNext();
    if (e.key === 'ArrowLeft') showPrev();
  });

  // Touch Swipe Gesture Detection for Mobile
  let touchStartX = 0;
  let touchEndX = 0;

  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  });

  lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  });

  function handleSwipe() {
    const swipeThreshold = 50;
    if (touchEndX < touchStartX - swipeThreshold) {
      // Swiped Left -> Next Image
      showNext();
    }
    if (touchEndX > touchStartX + swipeThreshold) {
      // Swiped Right -> Previous Image
      showPrev();
    }
  }
}
