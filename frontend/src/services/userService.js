import { apiGet, apiPatch } from './api';

const relativeTime = (value) => {
  if (!value) return 'Never';
  const seconds = Math.max(0, (Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

export const employeeIdFor = (id) => `EMP${String(id).padStart(3, '0')}`;

const mapUser = (user) => ({
  id: user.id,
  username: user.username,
  name: user.full_name || user.username,
  employee_id: employeeIdFor(user.id),
  department: user.department || 'Not specified',
  role: String(user.role || 'UNKNOWN').toUpperCase(),
  state: user.state || 'National',
  status: user.status || (user.is_active ? 'ACTIVE' : 'SUSPENDED'),
  last_active: relativeTime(user.last_login_at),
  created_at: user.created_at
});

export const userService = {
  getUsers: async () => {
    const response = await apiGet('/admin/users');
    const users = response?.data?.users || response?.users || [];
    return users.map(mapUser);
  },

  updateUserStatus: async (userId, status) => {
    const response = await apiPatch(`/admin/users/${userId}/status`, { status });
    return mapUser(response?.data || {});
  },

  updateUserRole: async (userId, role) => {
    const response = await apiPatch(`/admin/users/${userId}/role`, { role });
    return mapUser(response?.data || {});
  }
};

export default userService;
