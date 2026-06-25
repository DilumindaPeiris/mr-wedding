// RSVP Section Script
document.addEventListener('DOMContentLoaded', () => {
  initRsvpForm();
});

/* ==========================================
   RSVP FORM HANDLING
   ========================================== */
function initRsvpForm() {
  const form = document.getElementById('rsvp-form');
  const modal = document.getElementById('rsvp-modal');
  const closeModalBtn = document.getElementById('close-rsvp-modal');

  if (!form) return;

  // Real-time error removal
  form.querySelectorAll('input, select, textarea').forEach((input) => {
    input.addEventListener('input', () => {
      clearError(input);
    });
  });

  // Submit RSVP Form
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (validateForm(form)) {
      saveRsvpResponse(form);
      triggerSuccessEffects();
      form.reset();
    }
  });

  // Close Success Modal with luxury transition
  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener('click', () => {
      const modalContent = modal.querySelector('.glass-panel');
      
      gsap.to(modalContent, {
        scale: 0.88,
        opacity: 0,
        y: 25,
        duration: 0.4,
        ease: 'power2.in',
        onComplete: () => {
          modal.classList.add('hidden');
          modal.classList.remove('flex');
        }
      });
    });
  }
}

/* ==========================================
   FORM VALIDATION SYSTEM
   ========================================== */
function validateForm(form) {
  let isValid = true;

  // Name
  const name = document.getElementById('name');
  if (name && !name.value.trim()) {
    showError(name, 'Please enter your full name.');
    isValid = false;
  }

  // Email
  const email = document.getElementById('email');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email) {
    if (!email.value.trim()) {
      showError(email, 'Please enter your email address.');
      isValid = false;
    } else if (!emailRegex.test(email.value.trim())) {
      showError(email, 'Please enter a valid email address.');
      isValid = false;
    }
  }

  // Phone
  const phone = document.getElementById('phone');
  const phoneRegex = /^(?:\+?\d{1,3})?[-. (]*([0-9]{3})[-. )]*([0-9]{3})[-. ]*([0-9]{4})$|^\d{9,14}$/;
  if (phone) {
    if (!phone.value.trim()) {
      showError(phone, 'Please enter your contact number.');
      isValid = false;
    } else if (!phoneRegex.test(phone.value.trim().replace(/[\s\-\(\)]/g, ''))) {
      showError(phone, 'Please enter a valid phone number (at least 9 digits).');
      isValid = false;
    }
  }

  // Guests count
  const guests = document.getElementById('guests');
  if (guests && !guests.value) {
    showError(guests, 'Please select the number of guests.');
    isValid = false;
  }

  // Attendance Radio buttons
  const attendanceRadios = document.querySelectorAll('input[name="attendance"]');
  if (attendanceRadios.length > 0) {
    const isChecked = Array.from(attendanceRadios).some(r => r.checked);
    const radioContainer = attendanceRadios[0].closest('.flex-col');
    const radioError = radioContainer ? radioContainer.querySelector('.error-msg') : null;
    
    if (!isChecked) {
      if (radioError) {
        radioError.classList.remove('hidden');
      }
      isValid = false;
    } else {
      if (radioError) {
        radioError.classList.add('hidden');
      }
    }
  }

  return isValid;
}

function showError(input, message) {
  const container = input.closest('.luxury-input-group') || input.closest('.flex-col');
  if (!container) return;

  input.classList.remove('border-gold/30');
  input.classList.add('border-red-500');

  const errorSpan = container.querySelector('.error-msg');
  if (errorSpan) {
    errorSpan.innerText = message;
    errorSpan.classList.remove('hidden');
  }
}

function clearError(input) {
  const container = input.closest('.luxury-input-group') || input.closest('.flex-col');
  if (!container) return;

  input.classList.add('border-gold/30');
  input.classList.remove('border-red-500');

  const errorSpan = container.querySelector('.error-msg');
  if (errorSpan) {
    errorSpan.classList.add('hidden');
  }
}

/* ==========================================
   RSVP MOCK STORAGE
   ========================================== */
function saveRsvpResponse(form) {
  const name = document.getElementById('name') ? document.getElementById('name').value.trim() : '';
  const phone = document.getElementById('phone') ? document.getElementById('phone').value.trim() : '';
  const email = document.getElementById('email') ? document.getElementById('email').value.trim() : '';
  const guests = document.getElementById('guests') ? document.getElementById('guests').value : '1';
  const attendanceVal = form.querySelector('input[name="attendance"]:checked');
  const attendance = attendanceVal ? attendanceVal.value : 'attending';
  const dietary = document.getElementById('dietary') ? document.getElementById('dietary').value.trim() : '';
  const message = document.getElementById('message') ? document.getElementById('message').value.trim() : '';

  const newRsvp = {
    name,
    phone,
    email,
    guests,
    attendance: attendance === 'attending' ? 'Attending' : 'Declined',
    dietary: dietary || 'None',
    message: message || 'None',
    date: new Date().toLocaleDateString()
  };

  let rsvps = JSON.parse(localStorage.getItem('rsvps')) || [];
  rsvps.push(newRsvp);
  localStorage.setItem('rsvps', JSON.stringify(rsvps));
}

/* ==========================================
   CONFETTI & MODAL POP ANIMATIONS
   ========================================== */
function triggerSuccessEffects() {
  const modal = document.getElementById('rsvp-modal');
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');

    const modalContent = modal.querySelector('.glass-panel');
    gsap.fromTo(modalContent, 
      { scale: 0.85, opacity: 0, y: 30 },
      { scale: 1, opacity: 1, y: 0, duration: 0.7, ease: 'back.out(1.4)' }
    );
  }

  // Draw Luxury Champagne Gold & Blush White Confetti
  if (typeof confetti === 'function') {
    const end = Date.now() + (2.5 * 1000); // 2.5 seconds burst
    const colors = ['#C5A059', '#E7D7B9', '#FAF0ED', '#FFFFFF'];

    (function frame() {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.8 },
        colors: colors
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.8 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  }
}


