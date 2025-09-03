// Dashboard home functionality
document.addEventListener('DOMContentLoaded', function() {
    // Load user profile on page load
    loadUserProfile();

    async function loadUserProfile() {
        try {
            const response = await fetch('/api/auth/profile/', {
                headers: {
                    'X-CSRFToken': getCookie('csrftoken')
                }
            });

            if (response.ok) {
                const user = await response.json();
                displayUserInfo(user);
            } else {
                console.error('Failed to load user profile');
                document.getElementById('user-info').textContent = 'Failed to load user information';
            }
        } catch (error) {
            console.error('Profile loading error:', error);
            document.getElementById('user-info').textContent = 'Error loading user information';
        }
    }

    function displayUserInfo(user) {
        const userInfo = document.getElementById('user-info');
        const noRoleMessage = document.getElementById('no-role-message');
        const withRoleContent = document.getElementById('with-role-content');

        // Update user info
        const displayName = user.first_name && user.last_name
            ? `${user.first_name} ${user.last_name}`
            : user.username;
        userInfo.textContent = `Welcome back, ${displayName}!`;

        // Show appropriate content based on role
        const hasRole = user.role_name && user.role_name !== 'No Role Assigned';

        if (!hasRole && !user.is_superuser) {
            noRoleMessage.style.display = 'block';
            withRoleContent.style.display = 'none';
        } else {
            noRoleMessage.style.display = 'none';
            withRoleContent.style.display = 'block';

            // Update role info
            const roleInfo = document.getElementById('role-info');
            roleInfo.textContent = `Your role: ${user.role_name}`;

            // Display permissions (if any)
            displayPermissions(user);
        }
    }

    function displayPermissions(user) {
        const permissionsList = document.getElementById('permissions-list');

        if (user.is_superuser) {
            permissionsList.innerHTML = '<div class="permission-item">Superuser - Full Access</div>';
        } else if (user.permissions && user.permissions.length > 0) {
            let permissionsHTML = '';
            user.permissions.slice(0, 5).forEach(permission => {
                permissionsHTML += `<div class="permission-item">${permission}</div>`;
            });
            if (user.permissions.length > 5) {
                permissionsHTML += `<div class="permission-item">... and ${user.permissions.length - 5} more</div>`;
            }
            permissionsList.innerHTML = permissionsHTML;
        } else {
            permissionsList.innerHTML = '<div class="permission-item">Role-based permissions active</div>';
        }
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
