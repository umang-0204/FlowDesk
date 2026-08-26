/**
 * Contacts View Controller
 */

const ContactsView = {
  state: {
    contacts: [],
    searchQuery: '',
    statusFilter: 'all',
    viewMode: 'table' // 'table' or 'grid'
  },

  init() {
    const searchInput = document.getElementById('contacts-search-input');
    const statusSelect = document.getElementById('contacts-status-filter');
    const viewTableBtn = document.getElementById('contacts-view-table');
    const viewGridBtn = document.getElementById('contacts-view-grid');
    const newContactForm = document.getElementById('new-contact-form');

    if (searchInput) {
      let timeout = null;
      searchInput.addEventListener('input', (e) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          this.state.searchQuery = e.target.value;
          this.loadContacts();
        }, 300);
      });
    }

    if (statusSelect) {
      statusSelect.addEventListener('change', (e) => {
        this.state.statusFilter = e.target.value;
        this.loadContacts();
      });
    }

    if (viewTableBtn && viewGridBtn) {
      viewTableBtn.addEventListener('click', () => {
        this.state.viewMode = 'table';
        viewTableBtn.classList.add('active');
        viewGridBtn.classList.remove('active');
        this.renderContacts();
      });

      viewGridBtn.addEventListener('click', () => {
        this.state.viewMode = 'grid';
        viewGridBtn.classList.add('active');
        viewTableBtn.classList.remove('active');
        this.renderContacts();
      });
    }

    if (newContactForm) {
      newContactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleCreateContact(newContactForm);
      });
    }
  },

  async render() {
    await this.loadContacts();
  },

  async loadContacts() {
    const container = document.getElementById('contacts-list-container');
    if (!container) return;

    try {
      const params = {};
      if (this.state.searchQuery) params.search = this.state.searchQuery;
      if (this.state.statusFilter && this.state.statusFilter !== 'all') params.status = this.state.statusFilter;

      const res = await API.contacts.list(params);
      this.state.contacts = res.data.contacts;
      this.renderContacts();
    } catch (err) {
      container.innerHTML = `
        <div class="card text-center" style="padding: 3rem;">
          <div class="empty-icon" style="color:var(--accent-danger);">⚠️</div>
          <h3>Failed to load contacts</h3>
          <p style="color:var(--text-muted);">${Utils.escapeHTML(err.message)}</p>
        </div>
      `;
    }
  },

  renderContacts() {
    const container = document.getElementById('contacts-list-container');
    if (!container) return;

    const contacts = this.state.contacts;

    if (contacts.length === 0) {
      container.innerHTML = `
        <div class="card empty-state-box">
          <div class="empty-icon">👥</div>
          <h3>No contacts found</h3>
          <p style="color:var(--text-muted);">Try adjusting your search query or create a new contact.</p>
          <button class="btn btn-primary btn-sm" onclick="Utils.openModal('new-contact-modal')" style="margin-top:1rem;">
            + Add New Contact
          </button>
        </div>
      `;
      return;
    }

    if (this.state.viewMode === 'table') {
      container.innerHTML = `
        <div class="table-responsive card" style="padding:0; overflow:hidden;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Contact</th>
                <th>Company</th>
                <th>Status</th>
                <th>Tags</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${contacts.map(c => `
                <tr>
                  <td>
                    <div style="display:flex; align-items:center; gap:0.75rem;">
                      <div class="avatar-circle">${Utils.escapeHTML(c.name.charAt(0).toUpperCase())}</div>
                      <div>
                        <div style="font-weight:600; color:var(--text-primary); cursor:pointer;" onclick="ContactDetailView.open(${c.id})">
                          ${Utils.escapeHTML(c.name)}
                        </div>
                        <div style="font-size:0.75rem; color:var(--text-muted);">${Utils.escapeHTML(c.email)}</div>
                      </div>
                    </div>
                  </td>
                  <td>${Utils.escapeHTML(c.company)}</td>
                  <td>${Utils.getStatusBadgeHTML(c.status)}</td>
                  <td>
                    <div class="tags-flex">
                      ${c.tags && c.tags.length > 0
          ? c.tags.map(t => Utils.getTagChipHTML(t)).join('')
          : '<span style="color:var(--text-muted); font-size:0.75rem;">No tags</span>'}
                    </div>
                  </td>
                  <td>
                    <span class="badge-count">📝 ${c.notes_count || 0}</span>
                  </td>
                  <td>
                    <div style="display:flex; gap:0.5rem;">
                      <button class="btn btn-secondary btn-sm" onclick="ContactDetailView.open(${c.id})">
                        View & Notes
                      </button>
                      <button class="btn btn-danger-icon btn-sm" onclick="ContactsView.deleteContact(${c.id}, '${Utils.escapeHTML(c.name)}')">
                        &times;
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else {
      // Grid view
      container.innerHTML = `
        <div class="grid-layout">
          ${contacts.map(c => `
            <div class="card contact-grid-card" onclick="ContactDetailView.open(${c.id})">
              <div class="card-header-flex">
                <div style="display:flex; align-items:center; gap:0.75rem;">
                  <div class="avatar-circle">${Utils.escapeHTML(c.name.charAt(0).toUpperCase())}</div>
                  <div>
                    <h4 style="font-size:1rem; font-weight:600; margin:0;">${Utils.escapeHTML(c.name)}</h4>
                    <span style="font-size:0.8rem; color:var(--text-muted);">${Utils.escapeHTML(c.company)}</span>
                  </div>
                </div>
                ${Utils.getStatusBadgeHTML(c.status)}
              </div>
              <div style="margin: 1rem 0; font-size:0.85rem; color:var(--text-secondary);">
                <div>✉️ ${Utils.escapeHTML(c.email)}</div>
                ${c.phone ? `<div style="margin-top:0.25rem;">📞 ${Utils.escapeHTML(c.phone)}</div>` : ''}
              </div>
              <div class="tags-flex" style="margin-bottom:1rem;">
                ${c.tags && c.tags.length > 0
          ? c.tags.map(t => Utils.getTagChipHTML(t)).join('')
          : '<span style="color:var(--text-muted); font-size:0.75rem;">No tags</span>'}
              </div>
              <div class="card-footer-flex">
                <span style="font-size:0.75rem; color:var(--text-muted);">📝 ${c.notes_count || 0} notes</span>
                <span class="btn-text">Open Timeline &rarr;</span>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }
  },

  async handleCreateContact(form) {
    const btn = form.querySelector('button[type="submit"]');
    const name = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const phone = document.getElementById('contact-phone').value;
    const company = document.getElementById('contact-company').value;
    const status = document.getElementById('contact-status').value;
    const tagsRaw = document.getElementById('contact-tags-input').value;

    const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];

    try {
      btn.disabled = true;
      btn.innerText = 'Saving...';

      await API.contacts.create({ name, email, phone, company, status, tags });
      Utils.showToast(`Contact "${name}" created successfully!`, 'success');

      form.reset();
      Utils.closeModal('new-contact-modal');
      this.loadContacts();
      if (typeof DashboardView !== 'undefined') DashboardView.render();
    } catch (err) {
      Utils.showToast(err.message || 'Failed to create contact.', 'error');
    } finally {
      btn.disabled = false;
      btn.innerText = 'Create Contact';
    }
  },

  deleteContact(id, name) {
    Utils.confirmAction(
      'Delete Contact',
      `Are you sure you want to delete ${name}? All timeline notes will be deleted.`,
      async () => {
        try {
          await API.contacts.delete(id);
          Utils.showToast(`Contact ${name} deleted`, 'info');
          this.loadContacts();
          if (typeof DashboardView !== 'undefined') DashboardView.render();
        } catch (err) {
          Utils.showToast(err.message || 'Failed to delete contact', 'error');
        }
      }
    );
  }
};
