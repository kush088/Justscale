import axios from 'axios';
const api = axios.create({ baseURL: '/api', withCredentials: true, headers: { 'X-Requested-With': 'justscale' } });
export const errorText = (e) => e.response?.data?.message || 'Network error. Please try again.';
export default api;
