/**
 * FlowDesk Utility functions: Toasts, Modals, Formatters, Status Badges, Tag Chips
 */

const Utils = {
  /**
   * Displays toast notification
   */
  showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconSvg = '';
    if (type === 'success') {
      iconSvg = `<svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`;
    } else if (type === 'error') {
      iconSvg = `<svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>`;
    } else {
      iconSvg = `<svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
    }

    toast.innerHTML = `
      <div style="display:flex; align-items:center; gap:0.5rem;">
        ${iconSvg}
        <span>${Utils.escapeHTML(message)}</span>
      </div>
      <button onclick="this.parentElement.remove()" style="background:none; border:none; color:inherit; cursor:pointer; font-size:1.1rem;">&times;</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove();
      }
    }, 4000);
  },

  formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  timeAgo(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    return Utils.formatDate(dateString);
  },

  escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  },

  getStatusBadgeHTML(status) {
    const s = String(status || 'lead').toLowerCase();
    let badgeClass = 'badge-lead';
    let label = 'Lead';

    if (s === 'active') {
      badgeClass = 'badge-active';
      label = 'Active';
    } else if (s === 'churned') {
      badgeClass = 'badge-churned';
      label = 'Churned';
    }

    return `<span class="badge ${badgeClass}"><span class="status-dot"></span>${label}</span>`;
  },

  getTagChipHTML(tag, removable = false, contactId = null) {
    const name = Utils.escapeHTML(tag.name || tag);
    const color = tag.color || '#3b82f6';
    const tagId = tag.id || '';

    const removeBtn = removable && contactId && tagId ? `
      <button type="button" class="tag-chip-remove" onclick="ContactDetailView.detachTag(${contactId}, ${tagId}, event)">&times;</button>
    ` : '';

    return `
      <span class="tag-chip" style="--tag-color: ${color};">
        <span class="tag-dot" style="background-color:${color};"></span>
        <span>${name}</span>
        ${removeBtn}
      </span>
    `;
  },

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
    }
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
    }
  },

  confirmAction(title, message, onConfirm) {
    const modal = document.getElementById('confirm-modal');
    if (!modal) return;
    
    document.getElementById('confirm-modal-title').innerText = title;
    document.getElementById('confirm-modal-message').innerText = message;
    
    const confirmBtn = document.getElementById('confirm-modal-action');
    const newConfirmBtn = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);

    newConfirmBtn.addEventListener('click', () => {
      Utils.closeModal('confirm-modal');
      onConfirm();
    });

    Utils.openModal('confirm-modal');
  }
};
