/**
 * Global Activity Feed View Controller
 */

const ActivityView = {
  async render() {
    const container = document.getElementById('activity-feed-full-container');
    if (!container) return;

    container.innerHTML = '<div style="padding:3rem; text-align:center; color:var(--text-muted);">Loading system activity feed...</div>';

    try {
      const res = await API.activity.list(20);
      const activities = res.data.activities || [];

      if (activities.length === 0) {
        container.innerHTML = `
          <div class="card empty-state-box">
            <div class="empty-icon">⚡</div>
            <h3>No Activity Events</h3>
            <p style="color:var(--text-muted);">Create contacts, add notes, or change statuses to see live events here.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div class="card" style="padding:0; overflow:hidden;">
          <div style="padding:1rem 1.5rem; border-bottom:1px solid var(--border-color); background:var(--bg-surface); display:flex; align-items:center; justify-content:space-between;">
            <h3 style="font-size:1.1rem; font-weight:600; margin:0;">Live Activity Feed (Last 20 Events)</h3>
            <button class="btn btn-secondary btn-sm" onclick="ActivityView.render()">🔄 Refresh Feed</button>
          </div>
          <div class="activity-full-list" style="padding:1rem 1.5rem;">
            ${activities.map(act => `
              <div class="activity-full-item">
                <div class="activity-avatar-icon">${this.getEventIcon(act.event_type)}</div>
                <div style="flex:1;">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                    <span style="font-weight:600; font-size:0.9rem; color:var(--text-primary);">
                      ${Utils.escapeHTML(act.description)}
                    </span>
                    <span style="font-size:0.75rem; color:var(--text-muted); font-family:monospace;" title="${Utils.formatDate(act.created_at)}">
                      ${Utils.timeAgo(act.created_at)}
                    </span>
                  </div>
                  ${act.contact_name ? `
                    <div style="margin-top:0.25rem; font-size:0.8rem; color:var(--text-secondary);">
                      Contact: <span style="color:var(--accent-primary); cursor:pointer;" onclick="ContactDetailView.open(${act.contact_id})">${Utils.escapeHTML(act.contact_name)}</span>
                    </div>
                  ` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } catch (err) {
      container.innerHTML = `<div class="card text-danger">Failed to load activity feed: ${Utils.escapeHTML(err.message)}</div>`;
    }
  },

  getEventIcon(eventType) {
    switch (eventType) {
      case 'CONTACT_CREATED': return '👤';
      case 'STATUS_UPDATED': return '🔄';
      case 'NOTE_ADDED': return '📝';
      case 'NOTE_DELETED': return '🗑️';
      case 'TAG_ATTACHED': return '🏷️';
      case 'TAG_REMOVED': return '❌';
      case 'CONTACT_DELETED': return '🗑️';
      case 'USER_REGISTER': return '🎉';
      case 'USER_LOGIN': return '🔐';
      default: return '⚡';
    }
  }
};
