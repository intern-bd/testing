// Dashboard Sidebar functionality
document.addEventListener('DOMContentLoaded', function() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const sidebarMenu = document.getElementById('sidebar-menu');
    const headerUserInfo = document.getElementById('header-user-info');
    const headerLogoutBtn = document.getElementById('header-logout-btn');

    // Load user profile and sidebar
    loadUserProfile();
    loadSidebar();

    // Mobile sidebar toggle
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('open');
            sidebarOverlay.classList.toggle('active');
        });
    }

    // Close sidebar when clicking overlay
    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', function() {
            sidebar.classList.remove('open');
            sidebarOverlay.classList.remove('active');
        });
    }

    // Header logout functionality
    if (headerLogoutBtn) {
        headerLogoutBtn.addEventListener('click', async function() {
            const btnText = headerLogoutBtn.querySelector('.btn-text');
            const btnLoading = headerLogoutBtn.querySelector('.btn-loading');

            headerLogoutBtn.disabled = true;
            btnText.style.display = 'none';
            btnLoading.style.display = 'inline';

            try {
                const response = await fetch('/api/auth/logout/', {
                    method: 'POST',
                    headers: {
                        'X-CSRFToken': getCookie('csrftoken')
                    }
                });

                const result = await response.json();

                if (result.success) {
                    window.location.href = '/';
                } else {
                    console.error('Logout failed:', result);
                    alert('Logout failed. Please try again.');
                }
            } catch (error) {
                console.error('Logout error:', error);
                alert('Network error. Please try again.');
            } finally {
                headerLogoutBtn.disabled = false;
                btnText.style.display = 'inline';
                btnLoading.style.display = 'none';
            }
        });
    }

    async function loadUserProfile() {
        try {
            const response = await fetch('/api/auth/profile/', {
                headers: {
                    'X-CSRFToken': getCookie('csrftoken')
                }
            });

            if (response.ok) {
                const user = await response.json();
                displayHeaderUserInfo(user);

            } else {
                console.error('Failed to load user profile');
                if (headerUserInfo) {
                    headerUserInfo.textContent = 'Error loading user info';
                }
            }
        } catch (error) {
            console.error('Profile loading error:', error);
            if (headerUserInfo) {
                headerUserInfo.textContent = 'Error loading user info';
            }
        }
    }

    function displayHeaderUserInfo(user) {
        if (headerUserInfo) {
            const displayName = user.first_name && user.last_name
                ? `${user.first_name} ${user.last_name}`
                : user.username;
            headerUserInfo.textContent = `${displayName} (${user.email})`;
        }
    }

    async function loadSidebar() {
        try {
            const response = await fetch('/api/sidebar/', {
                headers: {
                    'X-CSRFToken': getCookie('csrftoken')
                }
            });

            if (response.ok) {
                const data = await response.json();
                displaySidebar(data.sidebar_items);
            } else {
                console.error('Failed to load sidebar');
                displayEmptySidebar();
            }
        } catch (error) {
            console.error('Sidebar loading error:', error);
            displayEmptySidebar();
        }
    }

    function displaySidebar(items) {
        if (!sidebarMenu) return;

        if (items.length === 0) {
            displayEmptySidebar();
            return;
        }

        const currentPath = window.location.pathname;
        let menuHTML = '';

        // Always show Dashboard first
        const isDashboardActive = currentPath === '/dashboard/';
        menuHTML += `
            <li>
                <a href="/dashboard/" class="sidebar-item ${isDashboardActive ? 'active' : ''}">
                    ${getIcon('dashboard')}
                    <span>Dashboard</span>
                </a>
            </li>
        `;

        // Add other menu items
        items.forEach(item => {
            if (item.name !== 'Dashboard') {
                const isActive = currentPath.startsWith(item.url);
                menuHTML += `
                    <li>
                        <a href="${item.url}" class="sidebar-item ${isActive ? 'active' : ''}">
                            ${getIcon(item.icon)}
                            <span>${item.name}</span>
                        </a>
                    </li>
                `;
            }
        });

        sidebarMenu.innerHTML = menuHTML;
    }

    function displayEmptySidebar() {
        if (!sidebarMenu) return;

        const currentPath = window.location.pathname;
        const isDashboardActive = currentPath === '/dashboard/';

        sidebarMenu.innerHTML = `
            <li>
                <a href="/dashboard/" class="sidebar-item ${isDashboardActive ? 'active' : ''}">
                    ${getIcon('dashboard')}
                    <span>Dashboard</span>
                </a>
            </li>
            <li class="sidebar-loading">
                <div class="sidebar-item">
                    <span>No additional menu items available</span>
                </div>
            </li>
        `;
    }

    function getIcon(iconName) {
        const icons = {
            dashboard: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5a2 2 0 012-2h4a2 2 0 012 2v6H8V5z"></path>
            </svg>`,
            group: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
            </svg>`,
            person: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
            </svg>`,
            announcement: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"></path>
            </svg>`,
            school: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"></path>
            </svg>`
        };
        return icons[iconName] || icons.dashboard;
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
});



// Global function for delete confirmation modal
function showDeleteModal(message, onConfirm) {
    const modal = document.getElementById('delete-modal');
    const messageEl = document.getElementById('delete-message');
    const cancelBtn = document.getElementById('delete-cancel-btn');
    const confirmBtn = document.getElementById('delete-confirm-btn');
    const confirmBtnText = confirmBtn.querySelector('.btn-text');
    const confirmBtnLoading = confirmBtn.querySelector('.btn-loading');

    if (messageEl) {
        messageEl.textContent = message;
    }

    modal.style.display = 'flex';

    // Reset button state
    confirmBtn.disabled = false;
    confirmBtnText.style.display = 'inline';
    confirmBtnLoading.style.display = 'none';

    // Handle cancel
    const handleCancel = () => {
        modal.style.display = 'none';
        cancelBtn.removeEventListener('click', handleCancel);
        confirmBtn.removeEventListener('click', handleConfirm);
    };

    // Handle confirm
    const handleConfirm = async () => {
        confirmBtn.disabled = true;
        confirmBtnText.style.display = 'none';
        confirmBtnLoading.style.display = 'inline';

        try {
            await onConfirm();
            modal.style.display = 'none';
        } catch (error) {
            console.error('Delete operation failed:', error);
        } finally {
            confirmBtn.disabled = false;
            confirmBtnText.style.display = 'inline';
            confirmBtnLoading.style.display = 'none';
        }

        cancelBtn.removeEventListener('click', handleCancel);
        confirmBtn.removeEventListener('click', handleConfirm);
    };

    cancelBtn.addEventListener('click', handleCancel);
    confirmBtn.addEventListener('click', handleConfirm);
}
