/**
 * PDF Card & List Item Renderer Component
 */

const PdfCardComponent = {
  renderGridCard(pdf, options = {}) {
    const isOwner = options.currentUserId ? (intVal(pdf.owner_id) === intVal(options.currentUserId)) : true;
    const isFav = pdf.is_favorite == 1;

    let visibilityBadgeClass = 'badge-private';
    if (pdf.visibility === 'shared') visibilityBadgeClass = 'badge-shared';
    if (pdf.visibility === 'public') visibilityBadgeClass = 'badge-public';

    const title = Utils.escapeHTML(pdf.title);
    const desc = Utils.escapeHTML(pdf.description || 'No description provided.');
    const size = Utils.formatBytes(pdf.file_size);
    const date = Utils.formatDate(pdf.created_at);

    return `
      <div class="card pdf-card" data-pdf-id="${pdf.id}">
        <div class="pdf-card-header">
          <div class="pdf-icon-wrapper">
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
            </svg>
          </div>
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <button class="btn btn-secondary btn-icon btn-sm btn-favorite ${isFav ? 'active' : ''}" 
                    onclick="PdfCardComponent.toggleFavorite(${pdf.id}, ${isFav}, event)" 
                    title="${isFav ? 'Remove Favorite' : 'Add Favorite'}">
              <svg width="16" height="16" fill="${isFav ? '#f59e0b' : 'none'}" stroke="${isFav ? '#f59e0b' : 'currentColor'}" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/>
              </svg>
            </button>
            <span class="badge ${visibilityBadgeClass}">${pdf.visibility}</span>
          </div>
        </div>

        <h3 class="pdf-card-title" title="${title}">${title}</h3>
        <p class="pdf-card-desc">${desc}</p>

        <div class="pdf-card-meta">
          <div>
            <div>${size}</div>
            <div style="font-size:0.75rem;">${date}</div>
          </div>

          <div class="pdf-card-actions">
            <button class="btn btn-secondary btn-sm" onclick="ViewerView.open(${pdf.id})" title="View PDF">
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            </button>

            <a class="btn btn-secondary btn-sm" href="${API.pdfs.downloadUrl(pdf.id)}" download title="Download">
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
            </a>

            ${isOwner ? `
              <button class="btn btn-secondary btn-sm" onclick="ViewerView.openShareModal(${pdf.id})" title="Share PDF">
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
              </button>

              <button class="btn btn-secondary btn-sm" onclick="PdfCardComponent.deletePdf(${pdf.id}, '${title}')" title="Delete">
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  },

  renderTableRow(pdf, options = {}) {
    const isOwner = options.currentUserId ? (intVal(pdf.owner_id) === intVal(options.currentUserId)) : true;
    const isFav = pdf.is_favorite == 1;

    let visibilityBadgeClass = 'badge-private';
    if (pdf.visibility === 'shared') visibilityBadgeClass = 'badge-shared';
    if (pdf.visibility === 'public') visibilityBadgeClass = 'badge-public';

    const title = Utils.escapeHTML(pdf.title);
    const ownerName = Utils.escapeHTML(pdf.owner_name || 'Me');
    const size = Utils.formatBytes(pdf.file_size);
    const date = Utils.formatDate(pdf.created_at);

    return `
      <tr data-pdf-id="${pdf.id}">
        <td>
          <div style="display:flex; align-items:center; gap:0.75rem;">
            <div class="pdf-icon-wrapper" style="width:36px; height:36px; flex-shrink:0;">
              <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
            </div>
            <div>
              <div style="font-weight:600;">${title}</div>
              <div style="font-size:0.75rem; color:var(--text-muted);">${pdf.original_filename}</div>
            </div>
          </div>
        </td>
        <td>${ownerName}</td>
        <td>${size}</td>
        <td>${date}</td>
        <td><span class="badge ${visibilityBadgeClass}">${pdf.visibility}</span></td>
        <td>
          <div style="display:flex; align-items:center; gap:0.35rem;">
            <button class="btn btn-secondary btn-sm" onclick="ViewerView.open(${pdf.id})">View</button>
            <a class="btn btn-secondary btn-sm" href="${API.pdfs.downloadUrl(pdf.id)}" download>Download</a>
            ${isOwner ? `
              <button class="btn btn-secondary btn-sm" onclick="ViewerView.openShareModal(${pdf.id})">Share</button>
              <button class="btn btn-danger btn-sm" onclick="PdfCardComponent.deletePdf(${pdf.id}, '${title}')">Delete</button>
            ` : ''}
          </div>
        </td>
      </tr>
    `;
  },

  async toggleFavorite(pdfId, currentIsFav, event) {
    if (event) event.stopPropagation();
    try {
      if (currentIsFav) {
        await API.favorites.remove(pdfId);
        Utils.showToast('Removed from favorites', 'info');
      } else {
        await API.favorites.add(pdfId);
        Utils.showToast('Added to favorites', 'success');
      }
      // Refresh current view
      Router.refreshCurrentView();
    } catch (err) {
      Utils.showToast(err.message || 'Failed to update favorite', 'error');
    }
  },

  deletePdf(pdfId, title) {
    Utils.confirmAction('Delete PDF', `Are you sure you want to permanently delete "${title}"?`, async () => {
      try {
        await API.pdfs.delete(pdfId);
        Utils.showToast('PDF deleted successfully', 'success');
        Router.refreshCurrentView();
      } catch (err) {
        Utils.showToast(err.message || 'Failed to delete PDF', 'error');
      }
    });
  }
};

function intVal(val) {
  return parseInt(val, 10);
}
