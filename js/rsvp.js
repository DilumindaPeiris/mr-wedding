// RSVP Section Script
document.addEventListener('DOMContentLoaded', () => {
  initRsvpForm();
  renderRsvpTable();
});

/* ==========================================
   RSVP FORM HANDLING
   ========================================== */
function initRsvpForm() {
  const form = document.getElementById('rsvp-form');
  const modal = document.getElementById('rsvp-modal');
  const closeModalBtn = document.getElementById('close-rsvp-modal');
  const clearBtn = document.getElementById('clear-rsvp-db');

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

  // Close Success Modal
  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener('click', () => {
      modal.classList.add('hidden');
      renderRsvpTable();
    });
  }

  // Clear Database
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear all submitted RSVPs?')) {
        localStorage.removeItem('rsvps');
        renderRsvpTable();
      }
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
  if (!name.value.trim()) {
    showError(name, 'Please enter your full name.');
    isValid = false;
  }

  // Email
  const email = document.getElementById('email');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.value.trim()) {
    showError(email, 'Please enter your email address.');
    isValid = false;
  } else if (!emailRegex.test(email.value.trim())) {
    showError(email, 'Please enter a valid email address.');
    isValid = false;
  }

  // Phone
  const phone = document.getElementById('phone');
  // Sri Lankan & international standard phone pattern: e.g. +94771234567, 0771234567, etc.
  const phoneRegex = /^(?:\+?\d{1,3})?[-. (]*([0-9]{3})[-. )]*([0-9]{3})[-. ]*([0-9]{4})$|^\d{9,14}$/;
  if (!phone.value.trim()) {
    showError(phone, 'Please enter your contact number.');
    isValid = false;
  } else if (!phoneRegex.test(phone.value.trim().replace(/[\s\-\(\)]/g, ''))) {
    showError(phone, 'Please enter a valid phone number (at least 9 digits).');
    isValid = false;
  }

  // Guests count
  const guests = document.getElementById('guests');
  if (!guests.value) {
    showError(guests, 'Please select the number of guests.');
    isValid = false;
  }

  // Attendance Radio buttons
  const attendanceRadios = document.querySelectorAll('input[name="attendance"]');
  const isChecked = Array.from(attendanceRadios).some(r => r.checked);
  const radioContainer = attendanceRadios[0].closest('.flex-col');
  const radioError = radioContainer.querySelector('.error-msg');
  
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

  return isValid;
}

function showError(input, message) {
  const container = input.closest('.flex-col');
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
  const container = input.closest('.flex-col');
  if (!container) return;

  input.classList.add('border-gold/30');
  input.classList.remove('border-red-500');

  const errorSpan = container.querySelector('.error-msg');
  if (errorSpan) {
    errorSpan.classList.add('hidden');
  }
}

/* ==========================================
   MOCK RESPONSES STORAGE
   ========================================== */
function saveRsvpResponse(form) {
  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const email = document.getElementById('email').value.trim();
  const guests = document.getElementById('guests').value;
  const attendance = form.querySelector('input[name="attendance"]:checked').value;
  const dietary = document.getElementById('dietary').value.trim();
  const message = document.getElementById('message').value.trim();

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

  // Retrieve existing responses
  let rsvps = JSON.parse(localStorage.getItem('rsvps')) || [];
  rsvps.push(newRsvp);
  
  // Save back
  localStorage.setItem('rsvps', JSON.stringify(rsvps));
}

/* ==========================================
   CONFETTI & MODAL EFFECTS
   ========================================== */
function triggerSuccessEffects() {
  // Show thank you modal
  const modal = document.getElementById('rsvp-modal');
  if (modal) {
    modal.classList.remove('hidden');
  }

  // Draw Luxury Gold & Blush Confetti
  if (typeof confetti === 'function') {
    const end = Date.now() + (2 * 1000);

    const colors = ['#D4AF37', '#E5C158', '#F7E7E7', '#FFFFFF'];

    (function frame() {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  }
}

/* ==========================================
   RENDER RESPONSES IN ADMIN PANEL
   ========================================== */
function renderRsvpTable() {
  const rsvpTableBody = document.getElementById('rsvp-table-body');
  const adminView = document.getElementById('rsvp-admin-view');
  
  if (!rsvpTableBody || !adminView) return;

  const rsvps = JSON.parse(localStorage.getItem('rsvps')) || [];

  if (rsvps.length === 0) {
    adminView.classList.add('hidden');
    rsvpTableBody.innerHTML = '';
    return;
  }

  // Show table if entries exist (useful for mock-up demonstrations)
  adminView.classList.remove('hidden');

  rsvpTableBody.innerHTML = rsvps.map((entry) => {
    const statusColor = entry.attendance === 'Attending' ? 'text-green-500' : 'text-red-500';
    return `
      <tr class="border-b border-gold/10 hover:bg-gold/5">
        <td class="py-2.5 font-semibold text-gold">${escapeHtml(entry.name)}</td>
        <td class="py-2.5 opacity-80">${escapeHtml(entry.phone)}</td>
        <td class="py-2.5 opacity-80">${entry.guests}</td>
        <td class="py-2.5 ${statusColor} font-bold">${entry.attendance}</td>
        <td class="py-2.5 italic opacity-70 truncate max-w-[150px]">${escapeHtml(entry.message)}</td>
      </tr>
    `;
  }).join('');
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
}
