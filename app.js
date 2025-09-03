/**
 * Main application JavaScript
 * Additional functionality can be added here
 */

// Global utility functions
window.utils = {
  // Format date for display
  formatDate: function (dateString) {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  },

  // Escape HTML to prevent XSS
  escapeHtml: function (text) {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return text.replace(/[&<>"']/g, function (m) {
      return map[m];
    });
  },

  // Show loading state
  showLoading: function (element, message = "Loading...") {
    element.innerHTML = `<p style="text-align: center; color: #666;">${message}</p>`;
  },

  // Show error state
  showError: function (element, message = "An error occurred") {
    element.innerHTML = `<p style="text-align: center; color: #e74c3c;">${message}</p>`;
  },
};

// Mobile menu functionality
function initializeMobileMenu() {
  const mobileMenuButton = document.getElementById('mobile-menu-button');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileMenuButton && mobileMenu) {
    mobileMenuButton.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();

      const isHidden = mobileMenu.classList.contains('hidden');

      if (isHidden) {
        mobileMenu.classList.remove('hidden');
        mobileMenu.style.display = 'block';
      } else {
        mobileMenu.classList.add('hidden');
        mobileMenu.style.display = 'none';
      }

      // Update button icon
      const icon = mobileMenuButton.querySelector('svg path');
      if (isHidden) {
        icon.setAttribute('d', 'M6 18L18 6M6 6l12 12');
      } else {
        icon.setAttribute('d', 'M4 6h16M4 12h16M4 18h16');
      }
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', function(event) {
      if (!mobileMenuButton.contains(event.target) && !mobileMenu.contains(event.target)) {
        mobileMenu.classList.add('hidden');
        mobileMenu.style.display = 'none';
        const icon = mobileMenuButton.querySelector('svg path');
        icon.setAttribute('d', 'M4 6h16M4 12h16M4 18h16');
      }
    });

    // Close mobile menu when window is resized to desktop
    window.addEventListener('resize', function() {
      if (window.innerWidth >= 768) {
        mobileMenu.classList.add('hidden');
        mobileMenu.style.display = 'none';
        const icon = mobileMenuButton.querySelector('svg path');
        icon.setAttribute('d', 'M4 6h16M4 12h16M4 18h16');
      }
    });
  }
}

// Toast notification system
window.toast = {
  show: function(message, type = 'success', duration = 5000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
      success: `<svg class="toast-icon success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
      </svg>`,
      error: `<svg class="toast-icon error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
      </svg>`,
      info: `<svg class="toast-icon info" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>`,
      warning: `<svg class="toast-icon warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
      </svg>`
    };

    toast.innerHTML = `
      <div class="toast-content">
        ${icons[type] || icons.info}
        <div class="toast-message">${window.utils.escapeHtml(message)}</div>
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()">
        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
    `;

    container.appendChild(toast);

    // Auto remove after duration
    if (duration > 0) {
      setTimeout(() => {
        if (toast.parentElement) {
          toast.style.animation = 'toastSlideOut 0.3s ease-in';
          setTimeout(() => toast.remove(), 300);
        }
      }, duration);
    }

    return toast;
  },

  success: function(message, duration) {
    return this.show(message, 'success', duration);
  },

  error: function(message, duration) {
    return this.show(message, 'error', duration);
  },

  info: function(message, duration) {
    return this.show(message, 'info', duration);
  },

  warning: function(message, duration) {
    return this.show(message, 'warning', duration);
  }
};

// Initialize app when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
  console.log("School Management System loaded");
  initializeMobileMenu();
});
