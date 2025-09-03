import apiClient from "./api-client.js";

export const getRecentNotices = () => apiClient.request("/notices/recent/");

export const getNotices = (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  return apiClient.request(`/notices/${queryString ? "?" + queryString : ""}`);
};

export const getNotice = (id) => apiClient.request(`/notices/${id}/`);

export const createNotice = (data) =>
  apiClient.request("/notices/", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateNotice = (id, data) =>
  apiClient.request(`/notices/${id}/`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteNotice = (id) =>
  apiClient.request(`/notices/${id}/`, { method: "DELETE" });
