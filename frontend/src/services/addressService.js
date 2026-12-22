import api from './api';

export const listAddresses = () => api.get('/addresses').then((r) => r.data.data);
export const saveAddress = (id, payload) =>
  (id ? api.put(`/addresses/${id}`, payload) : api.post('/addresses', payload)).then((r) => r.data.data);
export const removeAddress = (id) => api.delete(`/addresses/${id}`);
export const makeDefaultAddress = (id) => api.put(`/addresses/${id}/default`);
export const errorText = (err, fallback) => err.response?.data?.message || fallback;