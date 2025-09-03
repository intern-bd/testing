import apiClient from "./api-client.js";

// Public admission APIs (for frontend form submissions)
export const getAdmissions = (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiClient.request(`/admission/${queryString ? '?' + queryString : ''}`);
};

export const createAdmission = (data) =>
    apiClient.request('/admission/', {
        method: 'POST',
        body: JSON.stringify(data),
    });

// Management APIs (for dashboard CRUD operations)
export const getAdmissionsManagement = (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiClient.request(`/management/admissions/${queryString ? '?' + queryString : ''}`);
};

export const createAdmissionManagement = (data) =>
    apiClient.request('/management/admissions/create/', {
        method: 'POST',
        body: JSON.stringify(data),
    });

export const updateAdmissionManagement = (id, data) =>
    apiClient.request(`/management/admissions/${id}/`, {
        method: "PUT",
        body: JSON.stringify(data),
    });

export const deleteAdmissionManagement = (id) =>
    apiClient.request(`/management/admissions/${id}/`, { method: "DELETE" });

export const getAdmissionManagement = (id) =>
    apiClient.request(`/management/admissions/${id}/`);

// Legacy exports for backward compatibility
export const updateAdmission = updateAdmissionManagement;
export const deleteAdmission = deleteAdmissionManagement;