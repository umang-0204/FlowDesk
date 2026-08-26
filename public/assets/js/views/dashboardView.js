/**
 * Dashboard View Controller
 */

const DashboardView = {
  async render() {
    const statsContainer = document.getElementById('dashboard-stats-container');
    const recentActivityContainer = document.getElementById('dashboard-recent-activity');

    if (!statsContainer) return;

    try {
      const [statsRes, activityRes] = await Promise.all([
        API.stats.get(),
        API.activity.list(5)
      ]);

      const s = statsRes.data.stats;
      const activities = activityRes.data.activities || [];

      // Render Stats Cards
      statsContainer.innerHTML = `
        <div class="card metric-card">
          <div class="metric-icon" style="background:rgba(59,130,246,0.15); color:#3b82f6;">👥</div>
          <div>
            <div class="metric-value">${s.total_contacts || 0}</div>
            <div class="metric-label">Total Contacts</div>
          </div>
        </div>

        <div class="card metric-card">
          <div class="metric-icon" style="background:rgba(245,158,11,0.15); color:#f59e0b;">🟡</div>
          <div>
            <div class="metric-value">${s.lead_count || 0}</div>
            <div class="metric-label">Leads</div>
          </div>
        </div>

        <div class="card metric-card">
          <div class="metric-icon" style="background:rgba(16,185,129,0.15); color:#10b981;">🟢</div>
          <div>
            <div class="metric-value">${s.active_count || 0}</div>
            <div class="metric-label">Active Customers</div>
          </div>
        </div>

        <div class="card metric-card">
          <div class="metric-icon" style="background:rgba(239,68,68,0.15); color:#ef4444;">🔴</div>
          <div>
            <div class="metric-value">${s.churned_count || 0}</div>
            <div class="metric-label">Churned</div>
          </div>
        </div>

        <div class="card metric-card">
          <div class="metric-icon" style="background:rgba(168,85,247,0.15); color:#a855f7;">📝</div>
          <div>
            <div class="metric-value">${s.total_notes || 0}</div>
            <div class="metric-label">Timeline Notes</div>
          </div>
        </div>
      `;

      // Render Recent Activity Preview
      if (recentActivityContainer) {
        if (activities.length === 0) {
          recentActivityContainer.innerHTML = '<div style="color:var(--text-muted); text-align:center; padding:1.5rem;">No recent system events logged yet.</div>';
        } else {
          recentActivityContainer.innerHTML = activities.map(act => `
            <div class="activity-feed-item">
              <div class="activity-icon">${this.getEventIcon(act.event_type)}</div>
              <div style="flex:1;">
                <div style="font-size:0.875rem; color:var(--text-primary);">${Utils.escapeHTML(act.description)}</div>
                <div style="font-size:0.75rem; color:var(--text-muted); margin-top:0.2rem;">${Utils.timeAgo(act.created_at)}</div>
              </div>
            </div>
          `).join('');
        }
      }

    } catch (err) {
      statsContainer.innerHTML = `<div class="card text-danger">Failed to load CRM stats: ${Utils.escapeHTML(err.message)}</div>`;
    }
  },

  getEventIcon(eventType) {
    switch (eventType) {
      case 'CONTACT_CREATED': return '👤';
      case 'STATUS_UPDATED': return '🔄';
      case 'NOTE_ADDED': return '📝';
      case 'TAG_ATTACHED': return '🏷️';
      case 'TAG_REMOVED': return '❌';
      case 'CONTACT_DELETED': return '🗑️';
      default: return '⚡';
    }
  }
};
