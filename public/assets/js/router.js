/**
 * Client-Side Router & State Manager for FlowDesk CRM
 */

const Router = {
  state: {
    user: null,
    currentView: 'dashboard'
  },

  async init() {
    // Initialize View Controllers
    AuthView.init();
    NavbarComponent.init();
    ContactsView.init();
    ProfileView.init();

    // Listen to hash changes
    window.addEventListener('hashchange', () => this.handleHashChange());
    window.addEventListener('auth:unauthorized', () => {
      Utils.showToast('Session expired. Please log in again.', 'warning');
      this.state.user = null;
      this.showAuthLayout();
    });

    // Logout action handler
    document.querySelectorAll('.logout-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        try {
          await API.auth.logout();
          Utils.showToast('Logged out successfully', 'info');
        } catch (err) {
          // ignore
        }
        this.state.user = null;
        this.showAuthLayout();
      });
    });

    // Auth check on app load
    try {
      const res = await API.auth.me();
      this.state.user = res.data.user;
      NavbarComponent.updateUserDisplay(this.state.user);
      this.showAppLayout();
      this.handleHashChange();
    } catch (err) {
      this.state.user = null;
      this.showAuthLayout();
    }
  },

  showAuthLayout() {
    document.getElementById('auth-layout').style.display = 'flex';
    document.getElementById('app-layout').style.display = 'none';
  },

  showAppLayout() {
    document.getElementById('auth-layout').style.display = 'none';
    document.getElementById('app-layout').style.display = 'flex';
  },

  handleHashChange() {
    if (!this.state.user) {
      this.showAuthLayout();
      return;
    }

    let hash = window.location.hash.replace('#', '') || 'dashboard';
    const validViews = ['dashboard', 'contacts', 'activity', 'profile'];
    
    if (!validViews.includes(hash)) {
      hash = 'dashboard';
    }

    this.navigateTo(hash);
  },

  navigateTo(viewName) {
    if (window.location.hash !== `#${viewName}`) {
      window.location.hash = `#${viewName}`;
    }

    this.state.currentView = viewName;

    // Highlight active sidebar menu item
    document.querySelectorAll('.nav-item').forEach(item => {
      const targetView = item.getAttribute('data-view');
      if (targetView === viewName) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Hide all view containers
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.style.display = 'none';
    });

    // Show selected view container
    const activeSection = document.getElementById(`view-${viewName}`);
    if (activeSection) {
      activeSection.style.display = 'block';
    }

    // Trigger View Render
    switch (viewName) {
      case 'dashboard':
        DashboardView.render();
        break;
      case 'contacts':
        ContactsView.render();
        break;
      case 'activity':
        ActivityView.render();
        break;
      case 'profile':
        ProfileView.render();
        break;
    }
  },

  refreshCurrentView() {
    this.navigateTo(this.state.currentView);
  }
};

// Start application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  Router.init();
});
