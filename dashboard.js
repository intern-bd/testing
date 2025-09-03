import apiClient from "./api-client.js";

export const getDashboardStats = () => apiClient.request('/dashboard/stats/');
export const getUserPermissions = () => apiClient.request('/dashboard/permissions/');
export const getUsers = (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiClient.request(`/dashboard/users/${queryString ? '?' + queryString : ''}`);
};
export const updateUserRoles = (userId, groupIds) =>
    apiClient.request(`/dashboard/users/${userId}/update_roles/`, {
        method: 'POST',
        body: JSON.stringify({ groups: groupIds }),
    });
export const getGroups = () => apiClient.request('/dashboard/groups/');
export const getPermissions = () => apiClient.request('/dashboard/permissions/');
