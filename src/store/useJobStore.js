import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../lib/api';

const mapToBackendStatus = (status) => {
  switch (status) {
    case 'Wishlist': return 'wishlist';
    case 'Applied': return 'applied';
    case 'Interview': return 'interview'; 
    case 'Offer': return 'offer';
    case 'Accepted': return 'offer'; // map 'Accepted' to 'offer' because 'accepted' isn't in backend
    case 'Rejected': return 'rejected';
    default: return 'wishlist';
  }
};

const mapToFrontendStatus = (status) => {
  switch (status) {
    case 'wishlist': return 'Wishlist';
    case 'applied': return 'Applied';
    case 'phone_screen': return 'Interview'; 
    case 'interview': return 'Interview';
    case 'offer': return 'Offer';
    case 'rejected': return 'Rejected';
    default: return 'Wishlist';
  }
};

export const useJobStore = create(
  persist(
    (set, get) => ({
  applications: [],
  isLoading: false,
  error: null,
  searchTerm: '',
  statusFilter: 'All Status',
  
  // UI Actions
  setSearchTerm: (term) => set({ searchTerm: term }),
  setStatusFilter: (status) => set({ statusFilter: status }),

  // API Actions
  fetchApplications: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api('/applications');
      const mappedData = (data || []).map(app => ({
        ...app,
        status: mapToFrontendStatus(app.status)
      }));
      set({ applications: mappedData, isLoading: false });
    } catch (err) {
      set({ error: err.message, isLoading: false });
    }
  },

  addApplication: async (appData) => {
    // Generate temporary ID for optimistic UI
    const tempId = Math.random().toString(36).substring(2, 9);
    const optimisticApp = { ...appData, id: tempId, position: appData.position || 0 };

    set((state) => ({
      applications: [...state.applications, optimisticApp]
    }));

    try {
      const payload = { ...appData, status: mapToBackendStatus(appData.status) };
      const newApp = await api('/applications', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      
      const mappedNewApp = { ...newApp, status: mapToFrontendStatus(newApp.status) };

      // Swap temp ID with real ID from database
      set((state) => ({
        applications: state.applications.map(app => app.id === tempId ? mappedNewApp : app)
      }));
    } catch (err) {
      console.error('[addApplication] API failed, reverting. Error:', err.message);
      // Revert optimistic update
      set((state) => ({
        applications: state.applications.filter(app => app.id !== tempId),
        error: err.message
      }));
    }
  },

  editApplication: async (id, updatedApp) => {
    const previousState = get().applications;

    // Optimistic update
    set((state) => ({
      applications: state.applications.map(app => 
        app.id === id ? { ...app, ...updatedApp } : app
      )
    }));

    try {
      const payload = { ...updatedApp };
      if (payload.status) {
        payload.status = mapToBackendStatus(payload.status);
      }

      const dbApp = await api(`/applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      
      const mappedDbApp = { ...dbApp, status: mapToFrontendStatus(dbApp.status) };

      // Optionally sync with exactly what the DB returned if needed
      set((state) => ({
        applications: state.applications.map(app => app.id === id ? mappedDbApp : app)
      }));
    } catch (err) {
      // Revert
      set({ applications: previousState, error: err.message });
    }
  },

  deleteApplication: async (id) => {
    const previousState = get().applications;
    
    set((state) => ({
      applications: state.applications.filter(app => app.id !== id)
    }));

    try {
      await api(`/applications/${id}`, { method: 'DELETE' });
    } catch (err) {
      set({ applications: previousState, error: err.message });
    }
  },

  moveApplication: async (id, newStatus) => {
    const state = get();
    const previousState = state.applications;
    
    // Find the max position in the new status column to place at the bottom
    const columnApps = state.applications.filter(a => a.status === newStatus && a.id !== id);
    const newPosition = columnApps.length > 0 ? Math.max(...columnApps.map(a => a.position || 0)) + 1024 : 1024;

    // Optimistic UI update
    set({
      applications: state.applications.map(app => 
        app.id === id ? { ...app, status: newStatus, position: newPosition } : app
      )
    });

    try {
      // Step 1: Update status
      await api(`/applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: mapToBackendStatus(newStatus) }),
      });
      // Step 2: Update position
      await api(`/applications/${id}/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ position: newPosition })
      });
    } catch (err) {
      // Revert
      set({ applications: previousState, error: err.message });
    }
  },
    }),
    {
      name: 'jobtrackr-applications',
      partialize: (state) => ({ applications: state.applications }),
    }
  )
);

