import axios from 'axios';
import { DEMO_MODE } from '../auth';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

const api = axios.create({ baseURL, timeout: 15000 });

export async function fetchTables() {
  if (DEMO_MODE) return [];
  const { data } = await api.get('/meta/tables');
  return data.tables || [];
}

export async function fetchColumns(table) {
  if (DEMO_MODE) return [];
  const { data } = await api.get(`/meta/table/${table}/columns`);
  return data.columns || [];
}

export async function fetchTableRows(table, options = {}) {
  if (DEMO_MODE) return { rows: [] };
  const { limit = 100, offset = 0, orderBy, order = 'desc' } = options;
  const params = { limit, offset };
  if (orderBy) {
    params.orderBy = orderBy;
    params.order = order;
  }
  const { data } = await api.get(`/data/${table}`, { params });
  return data;
}

export async function fetchDashboardSummary() {
  if (DEMO_MODE) return {};
  const { data } = await api.get('/dashboard/summary');
  return data;
}

export { baseURL };
