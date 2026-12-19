import { apiPost, apiGet } from './api';

const TOKEN_KEY = 'niriksh_auth_token';
const USER_KEY = 'niriksh_current_user';

const saveUser = (user) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const authService = {
  /**
   * Sign in. The role comes from the backend account (chosen at signup and
   * verified by an administrator). The frontend never decides the role.
   */
  login: async (username, password) => {
    try {
      const response = await apiPost('/auth/login', { username: username.trim(), password });
      localStorage.setItem(TOKEN_KEY, response.access_token);

      const user = response.user || (await apiGet('/auth/me'));
      saveUser(user);

      return { success: true, user, token: response.access_token };
    } catch (error) {
      localStorage.removeItem(TOKEN_KEY);
      return {
        success: false,
        status: error.status,
        message: error.message || 'Invalid credentials.'
      };
    }
  },

  /**
   * Create an officer account with a requested role. The account stays
   * PENDING_VERIFICATION until an administrator approves it.
   */
  signup: async ({ username, password, fullName, requestedRole, department, state }) => {
    try {
      const response = await apiPost('/auth/signup', {
        username: username.trim(),
        password,
        full_name: fullName.trim(),
        requested_role: requestedRole,
        department: department?.trim() || null,
        state: state || null
      });
      return { success: true, user: response.user, message: response.message };
    } catch (error) {
      return { success: false, message: error.message || 'Unable to create account.' };
    }
  },

  /** Re-read the signed-in user from the backend (source of truth for role). */
  refreshCurrentUser: async () => {
    const user = await apiGet('/auth/me');
    saveUser(user);
    return user;
  },

  logout: async () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return { success: true };
  },

  getCurrentUser: () => {
    try {
      const value = localStorage.getItem(USER_KEY);
      return value ? JSON.parse(value) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated: () => Boolean(localStorage.getItem(TOKEN_KEY)),

  getToken: () => localStorage.getItem(TOKEN_KEY),

  requestAccess: async (payload) => {
    try {
      const response = await apiPost('/access/request', payload);
      return {
        success: response?.success !== false,
        data: response?.data,
        message: response?.message || 'Access request submitted.'
      };
    } catch (error) {
      return { success: false, message: error.message || 'Unable to submit access request.' };
    }
  }
};

export default authService;
