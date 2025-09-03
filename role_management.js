// Role Management functionality
document.addEventListener('DOMContentLoaded', function() {
    const createRoleBtn = document.getElementById('create-role-btn');
    const refreshRolesBtn = document.getElementById('refresh-roles-btn');
    const roleModal = document.getElementById('role-modal');
    const roleForm = document.getElementById('role-form');
    const saveRoleBtn = document.getElementById('save-role-btn');

    let currentRoleId = null;
    let allPermissions = [];

    // Load initial data
    loadRoles();
    loadPermissions();

    // Event listeners
    createRoleBtn.addEventListener('click', showCreateRoleModal);
    refreshRolesBtn.addEventListener('click', loadRoles);
    saveRoleBtn.addEventListener('click', saveRole);



    async function loadRoles() {
        const loadingEl = document.getElementById('roles-loading');
        const tableContainer = document.getElementById('roles-table-container');
        const emptyState = document.getElementById('roles-empty');
        const tableBody = document.getElementById('roles-table-body');

        loadingEl.style.display = 'block';
        tableContainer.style.display = 'none';
        emptyState.style.display = 'none';

        try {
            const response = await fetch('/api/roles/', {
                headers: {
                    'X-CSRFToken': getCookie('csrftoken')
                }
            });

            if (response.ok) {
                const roles = await response.json();
                displayRoles(roles);
            } else {
                console.error('Failed to load roles');
                showError('Failed to load roles');
            }
        } catch (error) {
            console.error('Error loading roles:', error);
            showError('Network error while loading roles');
        } finally {
            loadingEl.style.display = 'none';
        }
    }

    function displayRoles(roles) {
        const tableContainer = document.getElementById('roles-table-container');
        const emptyState = document.getElementById('roles-empty');
        const tableBody = document.getElementById('roles-table-body');

        if (roles.length === 0) {
            emptyState.style.display = 'block';
            return;
        }

        let tableHTML = '';
        roles.forEach(role => {
            const permissionsDisplay = role.permission_details.length > 0
                ? `<div class="permissions-list">
                     ${role.permission_details.slice(0, 3).map(p =>
                       `<span class="permission-tag">${p.name}</span>`
                     ).join('')}
                     ${role.permission_details.length > 3 ?
                       `<span class="permissions-count">+${role.permission_details.length - 3} more</span>` : ''}
                   </div>`
                : '<span class="permissions-count">No permissions</span>';

            tableHTML += `
                <tr>
                    <td>
                        <div class="role-info">
                            <div class="role-name">${escapeHtml(role.name)}</div>
                        </div>
                    </td>
                    <td>${permissionsDisplay}</td>
                    <td>
                        <span class="role-badge">${role.user_count} users</span>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-outline btn-xs" onclick="editRole(${role.id})">
                                Edit
                            </button>
                            <button class="btn btn-danger btn-xs" onclick="deleteRole(${role.id}, '${escapeHtml(role.name)}')">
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

    async function loadPermissions() {
        try {
            const response = await fetch('/api/permissions/', {
                headers: {
                    'X-CSRFToken': getCookie('csrftoken')
                }
            });

            if (response.ok) {
                allPermissions = await response.json();
            } else {
                console.error('Failed to load permissions');
            }
        } catch (error) {
            console.error('Error loading permissions:', error);
        }
    }

    function showCreateRoleModal() {
        currentRoleId = null;
        document.getElementById('role-modal-title').textContent = 'Create Role';
        document.getElementById('role-name').value = '';
        displayPermissions();
        roleModal.style.display = 'flex';
    }

    window.editRole = async function(roleId) {
        currentRoleId = roleId;
        document.getElementById('role-modal-title').textContent = 'Edit Role';

        try {
            const response = await fetch(`/api/roles/${roleId}/`, {
                headers: {
                    'X-CSRFToken': getCookie('csrftoken')
                }
            });

            if (response.ok) {
                const role = await response.json();
                document.getElementById('role-name').value = role.name;
                displayPermissions(role.permissions);
                roleModal.style.display = 'flex';
            } else {
                showError('Failed to load role details');
            }
        } catch (error) {
            console.error('Error loading role:', error);
            showError('Network error while loading role');
        }
    };

    function displayPermissions(selectedPermissions = []) {
        const loadingEl = document.getElementById('permissions-loading');
        const container = document.getElementById('permissions-container');

        if (allPermissions.length === 0) {
            loadingEl.style.display = 'block';
            container.style.display = 'none';
            return;
        }

        loadingEl.style.display = 'none';
        container.style.display = 'block';

        // Group permissions by app
        const groupedPermissions = {};
        allPermissions.forEach(permission => {
            const app = permission.app_label;
            if (!groupedPermissions[app]) {
                groupedPermissions[app] = [];
            }
            groupedPermissions[app].push(permission);
        });

        let permissionsHTML = `
            <div class="select-all-container">
                <label>
                    <input type="checkbox" id="select-all-permissions"> Select All
                </label>
            </div>
        `;

        Object.keys(groupedPermissions).forEach(app => {
            permissionsHTML += `
                <div class="permission-group">
                    <div class="permission-group-title">${app}</div>
            `;

            groupedPermissions[app].forEach(permission => {
                const isChecked = selectedPermissions.includes(permission.id);
                permissionsHTML += `
                    <div class="permission-item">
                        <input type="checkbox"
                               id="perm-${permission.id}"
                               name="permissions"
                               value="${permission.id}"
                               ${isChecked ? 'checked' : ''}>
                        <label for="perm-${permission.id}">${permission.name}</label>
                    </div>
                `;
            });

            permissionsHTML += '</div>';
        });

        container.innerHTML = permissionsHTML;

        // Add select all functionality
        const selectAllCheckbox = document.getElementById('select-all-permissions');
        const permissionCheckboxes = container.querySelectorAll('input[name="permissions"]');

        selectAllCheckbox.addEventListener('change', function() {
            permissionCheckboxes.forEach(checkbox => {
                checkbox.checked = this.checked;
            });
        });

        // Update select all state when individual checkboxes change
        permissionCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const checkedCount = container.querySelectorAll('input[name="permissions"]:checked').length;
                selectAllCheckbox.checked = checkedCount === permissionCheckboxes.length;
                selectAllCheckbox.indeterminate = checkedCount > 0 && checkedCount < permissionCheckboxes.length;
            });
        });

        // Set initial select all state
        const checkedCount = container.querySelectorAll('input[name="permissions"]:checked').length;
        selectAllCheckbox.checked = checkedCount === permissionCheckboxes.length;
        selectAllCheckbox.indeterminate = checkedCount > 0 && checkedCount < permissionCheckboxes.length;
    }

    async function saveRole() {
        const formData = new FormData(roleForm);
        const data = {
            name: formData.get('name'),
            permissions: Array.from(formData.getAll('permissions')).map(id => parseInt(id))
        };

        const btnText = saveRoleBtn.querySelector('.btn-text');
        const btnLoading = saveRoleBtn.querySelector('.btn-loading');
        const errorsEl = document.getElementById('role-form-errors');

        saveRoleBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';
        errorsEl.style.display = 'none';

        try {
            const url = currentRoleId ? `/api/roles/${currentRoleId}/` : '/api/roles/create/';
            const method = currentRoleId ? 'PUT' : 'POST';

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
                closeRoleModal();
                loadRoles();
                showSuccess(result.message);
            } else {
                displayFormErrors(result.errors, errorsEl);
            }
        } catch (error) {
            console.error('Error saving role:', error);
            showError('Network error while saving role');
        } finally {
            saveRoleBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
        }
    }

    window.deleteRole = function(roleId, roleName) {
        showDeleteModal(
            `Are you sure you want to delete the role "${roleName}"? This action cannot be undone and will remove this role from all assigned users.`,
            async () => {
                try {
                    const response = await fetch(`/api/roles/${roleId}/`, {
                        method: 'DELETE',
                        headers: {
                            'X-CSRFToken': getCookie('csrftoken')
                        }
                    });

                    const result = await response.json();

                    if (result.success) {
                        loadRoles();
                        showSuccess(result.message);
                    } else {
                        showError('Failed to delete role');
                    }
                } catch (error) {
                    console.error('Error deleting role:', error);
                    showError('Network error while deleting role');
                }
            }
        );
    };

    window.closeRoleModal = function() {
        roleModal.style.display = 'none';
        document.getElementById('role-form-errors').style.display = 'none';
    };

    window.showCreateRoleModal = showCreateRoleModal;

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
        // You can implement a toast notification system here
        console.log('Success:', message);
    }

    function showError(message) {
        // You can implement a toast notification system here
        console.error('Error:', message);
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
