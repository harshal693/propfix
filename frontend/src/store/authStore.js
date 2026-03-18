import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      setAuth: (user, token) => set({ user, token }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      logout: () => {
        set({ user: null, token: null });
      },

      isAuthenticated: () => !!get().token,

      hasRole: (role) => get().user?.role === role,

      dashboardPath: () => {
        const role = get().user?.role;
        const map = { tenant: '/tenant/dashboard', manager: '/manager/dashboard', contractor: '/contractor/dashboard' };
        return map[role] || '/login';
      },
    }),
    {
      name: 'propfix-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);
