/**
 * Navbar & Sidebar Interactive Controls
 */

const NavbarComponent = {
  init() {
    const mobileBtn = document.getElementById('mobile-toggle-btn');
    const sidebar = document.getElementById('sidebar');

    if (mobileBtn && sidebar) {
      mobileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
      });

      // Close sidebar on mobile link click
      document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
          if (window.innerWidth <= 992) {
            sidebar.classList.remove('open');
          }
        });
      });
    }

    // Theme Toggle
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('flowdesk_theme', newTheme);
      });
    }

    // Restore saved theme
    const savedTheme = localStorage.getItem('flowdesk_theme') || localStorage.getItem('pdfshare_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
  },

  updateUserDisplay(user) {
    if (!user) return;

    const userNameEls = document.querySelectorAll('.user-name-display');
    const userEmailEls = document.querySelectorAll('.user-email-display');
    const avatarEls = document.querySelectorAll('.user-avatar-display');

    const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

    userNameEls.forEach(el => el.textContent = user.name);
    userEmailEls.forEach(el => el.textContent = user.email);
    avatarEls.forEach(el => el.textContent = initials);
  },

  updateStorageMeter(totalBytes) {
    const maxStorage = 1073741824; // 1 GB allocation for demo
    const percentage = Math.min(100, Math.round((totalBytes / maxStorage) * 100));

    const fill = document.getElementById('storage-bar-fill');
    const label = document.getElementById('storage-usage-text');

    if (fill) fill.style.width = `${percentage}%`;
    if (label) label.textContent = `${Utils.formatBytes(totalBytes)} of 1 GB used`;
  }
};
