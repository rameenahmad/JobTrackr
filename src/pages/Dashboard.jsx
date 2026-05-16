import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Stats from '../components/dashboard/Stats';
import SearchFilter from '../components/dashboard/SearchFilter';
import Board from '../components/kanban/Board';
import ApplicationModal from '../components/modals/ApplicationModal';
import DeleteConfirmModal from '../components/modals/DeleteConfirmModal';
import { useJobStore } from '../store/useJobStore';

export default function Dashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [isViewOnly, setIsViewOnly] = useState(false);
  
  const [appToDeleteId, setAppToDeleteId] = useState(null);
  
  const { applications, deleteApplication, fetchApplications } = useJobStore();

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleAddClick = () => {
    setEditingApp(null);
    setIsViewOnly(false);
    setIsModalOpen(true);
  };

  const handleEditClick = (app) => {
    setEditingApp(app);
    setIsViewOnly(false);
    setIsModalOpen(true);
  };

  const handleViewClick = (app) => {
    setEditingApp(app);
    setIsViewOnly(true);
    setIsModalOpen(true);
  };

  const handleDeleteTrigger = (id) => {
    setAppToDeleteId(id);
  };

  const handleConfirmDelete = () => {
    if (appToDeleteId) {
      deleteApplication(appToDeleteId);
      setAppToDeleteId(null);
    }
  };

  const deletingApp = applications.find(a => a.id === appToDeleteId);

  return (
    <div className="h-screen bg-slate-50 flex flex-col font-sans overflow-hidden">
      <Navbar onAddClick={handleAddClick} />
      
      <main className="flex-1 px-8 py-8 overflow-hidden flex flex-col h-full contain-strict">
        <Stats />
        <SearchFilter />
        
        {/* Kanban Board Container */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <Board 
            onEditApplication={handleEditClick} 
            onViewApplication={handleViewClick} 
            onDeleteApplicationClick={handleDeleteTrigger}
          />
        </div>
      </main>

      <ApplicationModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        editApp={editingApp}
        isViewOnly={isViewOnly}
      />
      
      <DeleteConfirmModal
        isOpen={!!appToDeleteId}
        onClose={() => setAppToDeleteId(null)}
        onConfirm={handleConfirmDelete}
        applicationName={deletingApp ? deletingApp.company_name : ''}
      />
    </div>
  );
}
