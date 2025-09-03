// User Management functionality
document.addEventListener('DOMContentLoaded', function() {
    const createUserBtn = document.getElementById('create-user-btn');
    const refreshUsersBtn = document.getElementById('refresh-users-btn');
    const userSearch = document.getElementById('user-search');
    const userModal = document.getElementById('user-modal');
    const userForm = document.getElementById('user-form');
    const saveUserBtn = document.getElementById('save-user-btn');
    const assignRoleModal = document.getElementById('assign-role-modal');
    const assignRoleBtn = document.getElementById('assign-role-btn');
    const assignRoleForm = document.getElementById('assign-role-form');

    let allUsers = [];
    let allRoles = [];
    let currentUserId = null;
    let editingUserId = null;

    // Load initial data
    loadUsers();
    loadRoles();

    // Event listeners
    createUserBtn.addEventListener('click', showCreateUserModal);
    refreshUsersBtn.addEventListener('click', loadUsers);
    userSearch.addEventListener('input', filterUsers);
    saveUserBtn.addEventListener('click', saveUser);
    assignRoleBtn.addEventListener('click', assignRole);

    // Check permissions and hide/show create button
    setTimeout(() => {
        if (window.hasPermission && !window.hasPermission('auth.add_user')) {
            createUserBtn.style.display = 'none';
        }
    }, 100); // Small delay to ensure permissions are loaded

    async function loadUsers() {
        const loadingEl = document.getElementById('users-loading');
        const tableContainer = document.getElementById('users-table-container');
        const emptyState = document.getElementById('users-empty');

        loadingEl.style.display = 'block';
        tableContainer.style.display = 'none';
        emptyState.style.display = 'none';

        try {
            const response = await fetch('/api/users/', {
                headers: {
                    'X-CSRFToken': getCookie('csrftoken')
                }
            });

            if (response.ok) {
                allUsers = await response.json();
                displayUsers(allUsers);
            } else {
                console.error('Failed to load users');
                showError('Failed to load users');
            }
        } catch (error) {
            console.error('Error loading users:', error);
            showError('Network error while loading users');
        } finally {
            loadingEl.style.display = 'none';
        }
    }

    async function loadRoles() {
        try {
            const response = await fetch('/api/roles/', {
                headers: {
                    'X-CSRFToken': getCookie('csrftoken')
                }
            });

            if (response.ok) {
                allRoles = await response.json();
                populateRoleSelect();
            } else {
                console.error('Failed to load roles');
            }
        } catch (error) {
            console.error('Error loading roles:', error);
        }
    }

    function populateRoleSelect() {
        const roleSelect = document.getElementById('role-select');
        let optionsHTML = '<option value="">No Role (Remove all roles)</option>';

        allRoles.forEach(role => {
            optionsHTML += `<option value="${role.id}">${escapeHtml(role.name)}</option>`;
        });

        roleSelect.innerHTML = optionsHTML;
    }

    function displayUsers(users) {
        const tableContainer = document.getElementById('users-table-container');
        const emptyState = document.getElementById('users-empty');
        const tableBody = document.getElementById('users-table-body');

        if (users.length === 0) {
            emptyState.style.display = 'block';
            return;
        }

        let tableHTML = '';
        users.forEach(user => {
            const fullName = user.full_name;
            const joinedDate = new Date(user.date_joined).toLocaleDateString();

            let statusBadge = '';
            if (user.is_superuser) {
                statusBadge = '<span class="status-badge status-superuser">Superuser</span>';
            } else if (user.is_active) {
                statusBadge = '<span class="status-badge status-active">Active</span>';
            } else {
                statusBadge = '<span class="status-badge status-inactive">Inactive</span>';
            }

            const roleBadge = user.role_name === 'No Role Assigned'
                ? '<span class="role-badge role-none">No Role</span>'
                : `<span class="role-badge">${escapeHtml(user.role_name)}</span>`;

            let actionButtons = `
                <div class="action-buttons">
                    ${!user.is_superuser ? `
                        <button class="btn btn-outline btn-xs" onclick="editUser(${user.id})">
                            Edit
                        </button>
                        <button class="btn btn-outline btn-xs" onclick="showAssignRoleModal(${user.id})">
                            Assign Role
                        </button>
                        <button class="btn btn-danger btn-xs" onclick="deleteUser(${user.id}, '${escapeHtml(fullName)}')">
                            Delete
                        </button>
                    ` : `
                        <span class="text-muted">Superuser</span>
                    `}
                </div>
            `;

            tableHTML += `
                <tr>
                    <td data-label="User">
                        <div class="user-info">
                            <div class="user-name">${escapeHtml(fullName)}</div>
                            <div class="user-username">@${escapeHtml(user.username)}</div>
                        </div>
                    </td>
                    <td data-label="Email">${escapeHtml(user.email)}</td>
                    <td data-label="Current Role">${roleBadge}</td>
                    <td data-label="Status">${statusBadge}</td>
                    <td data-label="Joined">${joinedDate}</td>
                    <td data-label="Actions">${actionButtons}</td>
                </tr>
            `;
        });

        tableBody.innerHTML = tableHTML;
        tableContainer.style.display = 'block';
    }

    function filterUsers() {
        const searchTerm = userSearch.value.toLowerCase();
        const filteredUsers = allUsers.filter(user =>
            user.full_name.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm) ||
            user.username.toLowerCase().includes(searchTerm) ||
            user.role_name.toLowerCase().includes(searchTerm)
        );
        displayUsers(filteredUsers);
    }

    window.showAssignRoleModal = function(userId) {
        const user = allUsers.find(u => u.id === userId);
        if (!user) return;

        currentUserId = userId;

        // Update modal content
        document.getElementById('assign-user-name').textContent = user.full_name;
        document.getElementById('assign-user-email').textContent = user.email;
        document.getElementById('assign-current-role').textContent = `Current Role: ${user.role_name}`;

        // Set current role in select
        const roleSelect = document.getElementById('role-select');
        const currentRole = user.groups.length > 0 ? user.groups[0].id : '';
        roleSelect.value = currentRole;

        // Clear errors
        document.getElementById('assign-role-errors').style.display = 'none';

        assignRoleModal.style.display = 'flex';
    };

    async function assignRole() {
        const formData = new FormData(assignRoleForm);
        const data = {
            user_id: currentUserId,
            group_id: formData.get('group_id') || null
        };

        const btnText = assignRoleBtn.querySelector('.btn-text');
        const btnLoading = assignRoleBtn.querySelector('.btn-loading');
        const errorsEl = document.getElementById('assign-role-errors');

        assignRoleBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';
        errorsEl.style.display = 'none';

        try {
            const response = await fetch('/api/users/assign-role/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCookie('csrftoken')
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                closeAssignRoleModal();
                loadUsers();
                showSuccess(result.message);
            } else {
                displayFormErrors(result.errors, errorsEl);
            }
        } catch (error) {
            console.error('Error assigning role:', error);
            showError('Network error while assigning role');
        } finally {
            assignRoleBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
        }
    }

    function showCreateUserModal() {
        editingUserId = null;
        document.getElementById('user-modal-title').textContent = 'Create User';
        document.getElementById('user-first-name').value = '';
        document.getElementById('user-last-name').value = '';
        document.getElementById('user-username').value = '';
        document.getElementById('user-email').value = '';
        document.getElementById('user-phone').value = '';
        document.getElementById('user-password').value = '';
        document.getElementById('user-password-confirm').value = '';
        document.getElementById('user-is-active').checked = true;

        // Show password fields for new user
        document.getElementById('password-fields').style.display = 'block';
        document.getElementById('user-password').required = true;
        document.getElementById('user-password-confirm').required = true;

        document.getElementById('user-form-errors').style.display = 'none';
        userModal.style.display = 'flex';
    }

    window.editUser = async function(userId) {
        editingUserId = userId;
        document.getElementById('user-modal-title').textContent = 'Edit User';

        const user = allUsers.find(u => u.id === userId);
        if (!user) return;

        // Populate form fields
        document.getElementById('user-first-name').value = user.first_name || '';
        document.getElementById('user-last-name').value = user.last_name || '';
        document.getElementById('user-username').value = user.username;
        document.getElementById('user-email').value = user.email;
        document.getElementById('user-phone').value = user.phone_number || '';
        document.getElementById('user-is-active').checked = user.is_active;

        // Hide password fields for editing
        document.getElementById('password-fields').style.display = 'none';
        document.getElementById('user-password').required = false;
        document.getElementById('user-password-confirm').required = false;

        document.getElementById('user-form-errors').style.display = 'none';
        userModal.style.display = 'flex';
    };

    async function saveUser() {
        const formData = new FormData(userForm);
        const data = {
            first_name: formData.get('first_name'),
            last_name: formData.get('last_name'),
            username: formData.get('username'),
            email: formData.get('email'),
            phone_number: formData.get('phone_number') || null,
            is_active: formData.has('is_active')
        };

        // Add password for new users
        if (!editingUserId) {
            const password = formData.get('password');
            const passwordConfirm = formData.get('password_confirm');

            if (password !== passwordConfirm) {
                displayFormErrors({password: ['Passwords do not match']}, document.getElementById('user-form-errors'));
                return;
            }

            data.password = password;
        }

        const btnText = saveUserBtn.querySelector('.btn-text');
        const btnLoading = saveUserBtn.querySelector('.btn-loading');
        const errorsEl = document.getElementById('user-form-errors');

        saveUserBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';
        errorsEl.style.display = 'none';

        try {
            const url = editingUserId ? `/api/users/${editingUserId}/` : '/api/users/create/';
            const method = editingUserId ? 'PUT' : 'POST';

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
                closeUserModal();
                loadUsers();
                showSuccess(result.message);
            } else {
                displayFormErrors(result.errors, errorsEl);
            }
        } catch (error) {
            console.error('Error saving user:', error);
            showError('Network error while saving user');
        } finally {
            saveUserBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
        }
    }

    window.deleteUser = function(userId, userName) {
        showDeleteModal(
            `Are you sure you want to delete the user "${userName}"? This action cannot be undone.`,
            async () => {
                try {
                    const response = await fetch(`/api/users/${userId}/`, {
                        method: 'DELETE',
                        headers: {
                            'X-CSRFToken': getCookie('csrftoken')
                        }
                    });

                    const result = await response.json();

                    if (result.success) {
                        loadUsers();
                        showSuccess(result.message);
                    } else {
                        showError('Failed to delete user');
                    }
                } catch (error) {
                    console.error('Error deleting user:', error);
                    showError('Network error while deleting user');
                }
            }
        );
    };

    window.closeUserModal = function() {
        userModal.style.display = 'none';
        document.getElementById('user-form-errors').style.display = 'none';
        editingUserId = null;
    };

    window.closeAssignRoleModal = function() {
        assignRoleModal.style.display = 'none';
        document.getElementById('assign-role-errors').style.display = 'none';
        currentUserId = null;
    };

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
});
