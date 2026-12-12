import { create } from 'zustand';

export type UserRole = 'client' | 'freelancer';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppState {
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  toasts: Toast[];
  addToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeRole: 'client',
  setActiveRole: (role) => {
    set({ activeRole: role });
    const roleName = role === 'client' ? 'Klien (Pemilik Proyek)' : 'Freelancer / Agensi';
    set((state) => ({
      toasts: [
        ...state.toasts,
        {
          id: Math.random().toString(36).substring(2, 9),
          message: `Peran aktif diubah ke: ${roleName}`,
          type: 'info',
        },
      ],
    }));
  },
  toasts: [],
  addToast: (message, type = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 4000);
  },
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));
