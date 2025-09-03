// Notice Management functionality
document.addEventListener('DOMContentLoaded', function() {
    const createNoticeBtn = document.getElementById('create-notice-btn');
    const refreshNoticesBtn = document.getElementById('refresh-notices-btn');
    const noticeSearch = document.getElementById('notice-search');
    const noticeModal = document.getElementById('notice-modal');
    const noticeForm = document.getElementById('notice-form');
    const saveNoticeBtn = document.getElementById('save-notice-btn');

    let currentNoticeId = null;

    // Load initial data
    loadNotices();

    // Event listeners
    createNoticeBtn.addEventListener('click', showCreateNoticeModal);
    refreshNoticesBtn.addEventListener('click', loadNotices);
    noticeSearch.addEventListener('input', debounce(loadNotices, 300));
    saveNoticeBtn.addEventListener('click', saveNotice);

    // Check permissions and hide/show create button
    setTimeout(() => {
        if (window.hasPermission && !window.hasPermission('domain.add_notice')) {
            createNoticeBtn.style.display = 'none';
        }
    }, 100); // Small delay to ensure permissions are loaded

    async function loadNotices() {
        const loadingEl = document.getElementById('notices-loading');
        const tableContainer = document.getElementById('notices-table-container');
        const emptyState = document.getElementById('notices-empty');
        const tableBody = document.getElementById('notices-table-body');

        loadingEl.style.display = 'block';
        tableContainer.style.display = 'none';
        emptyState.style.display = 'none';

        try {
            const searchParams = new URLSearchParams();
            const search = noticeSearch.value.trim();

            if (search) searchParams.append('search', search);

            const response = await fetch(`/api/management/notices/?${searchParams}`, {
                headers: {
                    'X-CSRFToken': getCookie('csrftoken')
                }
            });

            if (response.ok) {
                const notices = await response.json();
                displayNotices(notices);
            } else {
                console.error('Failed to load notices');
                showError('Failed to load notices');
            }
        } catch (error) {
            console.error('Error loading notices:', error);
            showError('Network error while loading notices');
        } finally {
            loadingEl.style.display = 'none';
        }
    }

    function displayNotices(notices) {
        const tableContainer = document.getElementById('notices-table-container');
        const emptyState = document.getElementById('notices-empty');
        const tableBody = document.getElementById('notices-table-body');

        if (notices.length === 0) {
            emptyState.style.display = 'block';
            return;
        }

        let tableHTML = '';
        notices.forEach(notice => {
            const createdDate = new Date(notice.create_date).toLocaleDateString();
            const statusBadge = notice.published
                ? '<span class="status-badge status-active">Published</span>'
                : '<span class="status-badge status-inactive">Draft</span>';

            const createdBy = notice.created_by_name || notice.created_by_email || 'Unknown';

            tableHTML += `
                <tr>
                    <td data-label="Title">
                        <div class="notice-info">
                            <div class="notice-title">${escapeHtml(notice.title)}</div>
                            <div class="notice-preview">${escapeHtml(notice.content.substring(0, 100))}${notice.content.length > 100 ? '...' : ''}</div>
                        </div>
                    </td>
                    <td data-label="Status">${statusBadge}</td>
                    <td data-label="Created By">${escapeHtml(createdBy)}</td>
                    <td data-label="Created Date">${createdDate}</td>
                    <td data-label="Actions">
                        <div class="action-buttons">
                            <button class="btn btn-outline btn-xs" onclick="editNotice(${notice.id})">
                                Edit
                            </button>
                            <button class="btn btn-danger btn-xs" onclick="deleteNotice(${notice.id}, '${escapeHtml(notice.title)}')">
                                Delete
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });

        tableBody.innerHTML = tableHTML;
        tableContainer.style.display = 'block';
    }

    function showCreateNoticeModal() {
        currentNoticeId = null;
        document.getElementById('notice-modal-title').textContent = 'Create Notice';
        document.getElementById('notice-title').value = '';
        document.getElementById('notice-content').value = '';
        document.getElementById('notice-published').checked = false;
        document.getElementById('notice-form-errors').style.display = 'none';
        noticeModal.style.display = 'flex';
    }

    window.editNotice = async function(noticeId) {
        currentNoticeId = noticeId;
        document.getElementById('notice-modal-title').textContent = 'Edit Notice';

        try {
            const response = await fetch(`/api/management/notices/${noticeId}/`, {
                headers: {
                    'X-CSRFToken': getCookie('csrftoken')
                }
            });

            if (response.ok) {
                const notice = await response.json();
                document.getElementById('notice-title').value = notice.title;
                document.getElementById('notice-content').value = notice.content;
                document.getElementById('notice-published').checked = notice.published;
                document.getElementById('notice-form-errors').style.display = 'none';
                noticeModal.style.display = 'flex';
            } else {
                showError('Failed to load notice details');
            }
        } catch (error) {
            console.error('Error loading notice:', error);
            showError('Network error while loading notice');
        }
    };

    async function saveNotice() {
        const formData = new FormData(noticeForm);
        const data = {
            title: formData.get('title'),
            content: formData.get('content'),
            published: formData.has('published')
        };

        const btnText = saveNoticeBtn.querySelector('.btn-text');
        const btnLoading = saveNoticeBtn.querySelector('.btn-loading');
        const errorsEl = document.getElementById('notice-form-errors');

        saveNoticeBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';
        errorsEl.style.display = 'none';

        try {
            const url = currentNoticeId ? `/api/management/notices/${currentNoticeId}/` : '/api/management/notices/create/';
            const method = currentNoticeId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCookie('csrftoken')
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                closeNoticeModal();
                loadNotices();
                showSuccess(result.message);
            } else {
                displayFormErrors(result.errors, errorsEl);
            }
        } catch (error) {
            console.error('Error saving notice:', error);
            showError('Network error while saving notice');
        } finally {
            saveNoticeBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
        }
    }

    window.deleteNotice = function(noticeId, noticeTitle) {
        showDeleteModal(
            `Are you sure you want to delete the notice "${noticeTitle}"? This action cannot be undone.`,
            async () => {
                try {
                    const response = await fetch(`/api/management/notices/${noticeId}/`, {
                        method: 'DELETE',
                        headers: {
                            'X-CSRFToken': getCookie('csrftoken')
                        }
                    });

                    const result = await response.json();

                    if (result.success) {
                        loadNotices();
                        showSuccess(result.message);
                    } else {
                        showError('Failed to delete notice');
                    }
                } catch (error) {
                    console.error('Error deleting notice:', error);
                    showError('Network error while deleting notice');
                }
            }
        );
    };

    window.closeNoticeModal = function() {
        noticeModal.style.display = 'none';
        document.getElementById('notice-form-errors').style.display = 'none';
    };

    window.showCreateNoticeModal = showCreateNoticeModal;

    function displayFormErrors(errors, errorElement) {
        let errorHTML = '<p><strong>Please correct the following errors:</strong></p>';
        for (const [field, messages] of Object.entries(errors)) {
            const fieldName = field.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
            if (Array.isArray(messages)) {
                errorHTML += `<p>${fieldName}: ${messages.join(', ')}</p>`;
            } else {
                errorHTML += `<p>${fieldName}: ${messages}</p>`;
            }
        }
        errorElement.innerHTML = errorHTML;
        errorElement.style.display = 'block';
    }

    function showSuccess(message) {
        window.toast.success(message);
    }

    function showError(message) {
        window.toast.error(message);
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
});
