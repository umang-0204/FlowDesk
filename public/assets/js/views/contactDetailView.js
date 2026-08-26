/**
 * Contact Detail & Timeline View Controller
 */

const ContactDetailView = {
  state: {
    contactId: null,
    contact: null,
    availableTags: []
  },

  async open(contactId) {
    this.state.contactId = contactId;
    Utils.openModal('contact-detail-modal');
    await this.loadContactDetails();
  },

  async loadContactDetails() {
    const bodyContainer = document.getElementById('contact-detail-body');
    if (!bodyContainer) return;

    bodyContainer.innerHTML = '<div style="padding:3rem; text-align:center; color:var(--text-muted);">Loading contact timeline...</div>';

    try {
      const [res, tagsRes] = await Promise.all([
        API.contacts.getDetails(this.state.contactId),
        API.tags.list()
      ]);

      this.state.contact = res.data.contact;
      this.state.availableTags = tagsRes.data.tags || [];
      this.render();
    } catch (err) {
      bodyContainer.innerHTML = `
        <div style="padding:2rem; text-align:center; color:var(--accent-danger);">
          Failed to load details: ${Utils.escapeHTML(err.message)}
        </div>
      `;
    }
  },

  render() {
    const c = this.state.contact;
    const bodyContainer = document.getElementById('contact-detail-body');
    if (!bodyContainer || !c) return;

    // Build timeline notes HTML (oldest to newest as per spec)
    const notesHtml = c.notes && c.notes.length > 0 ? c.notes.map(n => `
      <div class="timeline-item" id="note-item-${n.id}">
        <div class="timeline-dot"></div>
        <div class="timeline-content card">
          <div class="timeline-header">
            <span class="timeline-author">${Utils.escapeHTML(n.author_name || 'User')}</span>
            <span class="timeline-time" title="${Utils.formatDate(n.created_at)}">${Utils.timeAgo(n.created_at)}</span>
            <button class="note-delete-btn" onclick="ContactDetailView.deleteNote(${n.id})" title="Delete Note">&times;</button>
          </div>
          <p class="timeline-text">${Utils.escapeHTML(n.content)}</p>
        </div>
      </div>
    `).join('') : `
      <div class="empty-notes-notice card" style="text-align:center; padding:1.5rem;">
        <p style="color:var(--text-muted); margin:0;">No notes written yet. Add the first note below!</p>
      </div>
    `;

    // Available tags options for dropdown
    const attachedTagIds = (c.tags || []).map(t => t.id);
    const unattachedTags = this.state.availableTags.filter(t => !attachedTagIds.includes(t.id));

    bodyContainer.innerHTML = `
      <!-- Contact Header Info Card -->
      <div class="card detail-header-card" style="margin-bottom: 1.5rem;">
        <div class="detail-header-flex">
          <div style="display:flex; align-items:center; gap:1rem;">
            <div class="avatar-circle-lg">${Utils.escapeHTML(c.name.charAt(0).toUpperCase())}</div>
            <div>
              <h2 style="font-size:1.4rem; font-weight:700; margin:0;">${Utils.escapeHTML(c.name)}</h2>
              <div style="color:var(--text-secondary); font-size:0.9rem;">${Utils.escapeHTML(c.company)}</div>
            </div>
          </div>
          
          <!-- Inline Status Change Dropdown -->
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <label class="metadata-label" style="margin:0;">Status:</label>
            <select class="form-control status-select" onchange="ContactDetailView.updateStatus(this.value)">
              <option value="lead" ${c.status === 'lead' ? 'selected' : ''}>🟡 Lead</option>
              <option value="active" ${c.status === 'active' ? 'selected' : ''}>🟢 Active</option>
              <option value="churned" ${c.status === 'churned' ? 'selected' : ''}>🔴 Churned</option>
            </select>
          </div>
        </div>

        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:1rem; margin-top:1rem; padding-top:1rem; border-top:1px solid var(--border-color); font-size:0.875rem;">
          <div><strong>Email:</strong> <a href="mailto:${Utils.escapeHTML(c.email)}" style="color:var(--accent-primary);">${Utils.escapeHTML(c.email)}</a></div>
          <div><strong>Phone:</strong> ${c.phone ? Utils.escapeHTML(c.phone) : '<span style="color:var(--text-muted);">Not provided</span>'}</div>
          <div><strong>Added On:</strong> ${Utils.formatDate(c.created_at)}</div>
        </div>

        <!-- Tags Manager Section -->
        <div style="margin-top:1rem; padding-top:1rem; border-top:1px solid var(--border-color);">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:0.5rem;">
            <span class="metadata-label">Tags / Labels</span>
            <div style="display:flex; gap:0.5rem;">
              <select id="attach-tag-select" class="form-control" style="padding:0.2rem 0.5rem; font-size:0.8rem; width:130px;">
                <option value="">+ Select Tag</option>
                ${unattachedTags.map(t => `<option value="${t.id}">${Utils.escapeHTML(t.name)}</option>`).join('')}
              </select>
              <button class="btn btn-secondary btn-sm" onclick="ContactDetailView.attachSelectedTag()">Attach Tag</button>
            </div>
          </div>
          <div class="tags-flex">
            ${c.tags && c.tags.length > 0
        ? c.tags.map(t => Utils.getTagChipHTML(t, true, c.id)).join('')
        : '<span style="color:var(--text-muted); font-size:0.8rem;">No tags attached yet.</span>'}
          </div>
        </div>
      </div>

      <!-- Add Note Inline Form -->
      <div class="card" style="margin-bottom: 1.5rem;">
        <h4 style="font-size:1rem; font-weight:600; margin-bottom:0.75rem;">📝 Add Note to Timeline</h4>
        <form onsubmit="ContactDetailView.handleAddNote(event)">
          <textarea id="new-note-content" class="form-control" rows="3" style="width:100%; resize:vertical;" placeholder="Write a note about this contact (meeting summary, follow-up agreement, preference...)" required></textarea>
          <div style="display:flex; justify-content:flex-end; margin-top:0.75rem;">
            <button type="submit" class="btn btn-primary btn-sm">Post Note</button>
          </div>
        </form>
      </div>

      <!-- Timeline Header & Feed -->
      <div style="margin-bottom:1rem; display:flex; align-items:center; justify-content:space-between;">
        <h3 style="font-size:1.1rem; font-weight:600; margin:0;">Timeline Notes (${c.notes ? c.notes.length : 0})</h3>
        <span style="font-size:0.75rem; color:var(--text-muted);">Sorted oldest to newest</span>
      </div>

      <div class="timeline-container">
        ${notesHtml}
      </div>
    `;
  },

  async updateStatus(newStatus) {
    try {
      await API.contacts.update(this.state.contactId, { status: newStatus });
      Utils.showToast(`Status updated to ${newStatus}`, 'success');
      this.state.contact.status = newStatus;
      if (typeof ContactsView !== 'undefined') ContactsView.loadContacts();
      if (typeof DashboardView !== 'undefined') DashboardView.render();
    } catch (err) {
      Utils.showToast(err.message || 'Failed to update status', 'error');
    }
  },

  async handleAddNote(e) {
    e.preventDefault();
    const textarea = document.getElementById('new-note-content');
    const content = textarea.value.trim();
    if (!content) return;

    try {
      await API.notes.add(this.state.contactId, content);
      Utils.showToast('Note added to timeline', 'success');
      textarea.value = '';
      await this.loadContactDetails();
      if (typeof ContactsView !== 'undefined') ContactsView.loadContacts();
      if (typeof DashboardView !== 'undefined') DashboardView.render();
    } catch (err) {
      Utils.showToast(err.message || 'Failed to post note', 'error');
    }
  },

  async deleteNote(noteId) {
    try {
      await API.notes.delete(noteId);
      Utils.showToast('Note deleted', 'info');
      await this.loadContactDetails();
      if (typeof ContactsView !== 'undefined') ContactsView.loadContacts();
      if (typeof DashboardView !== 'undefined') DashboardView.render();
    } catch (err) {
      Utils.showToast(err.message || 'Failed to delete note', 'error');
    }
  },

  async attachSelectedTag() {
    const select = document.getElementById('attach-tag-select');
    const tagId = select.value;
    if (!tagId) return;

    try {
      await API.tags.attach(this.state.contactId, { tag_id: tagId });
      Utils.showToast('Tag attached', 'success');
      await this.loadContactDetails();
      if (typeof ContactsView !== 'undefined') ContactsView.loadContacts();
    } catch (err) {
      Utils.showToast(err.message || 'Failed to attach tag', 'error');
    }
  },

  async detachTag(contactId, tagId, event) {
    if (event) event.stopPropagation();
    try {
      await API.tags.detach(contactId, tagId);
      Utils.showToast('Tag removed', 'info');
      await this.loadContactDetails();
      if (typeof ContactsView !== 'undefined') ContactsView.loadContacts();
    } catch (err) {
      Utils.showToast(err.message || 'Failed to remove tag', 'error');
    }
  }
};
