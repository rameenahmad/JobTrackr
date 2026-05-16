import { useMemo, useState } from 'react';
import { DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useJobStore } from '../../store/useJobStore';
import { Column } from './Column';
import { ApplicationCard } from './ApplicationCard';

const COLUMNS = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Accepted', 'Rejected'];

export default function Board({ onEditApplication, onViewApplication, onDeleteApplicationClick }) {
  const { applications, moveApplication, searchTerm, statusFilter } = useJobStore();
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      const matchesSearch = app.company_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            app.job_title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All Status' || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  const activeApplication = useMemo(() => {
    return applications.find(app => app.id === activeId);
  }, [activeId, applications]);

  const filteredColumns = useMemo(() => {
    return COLUMNS.filter(columnId => {
      if (statusFilter !== 'All Status') {
        return columnId === statusFilter;
      }
      if (searchTerm) {
        return filteredApplications.some(app => app.status === columnId);
      }
      return true;
    });
  }, [statusFilter, searchTerm, filteredApplications]);

  const handleDelete = (id) => {
    if (onDeleteApplicationClick) {
      onDeleteApplicationClick(id);
    }
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      // The over.id is the column id since that's what we set in useDroppable
      moveApplication(active.id, over.id);
    }
    
    setActiveId(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 h-full overflow-x-auto pb-4 custom-scrollbar">
        {filteredColumns.map(columnId => (
          <Column
            key={columnId}
            id={columnId}
            title={columnId}
            applications={filteredApplications.filter(app => app.status === columnId)}
            onEdit={onEditApplication}
            onDelete={handleDelete}
            onView={onViewApplication}
          />
        ))}
      </div>

      <DragOverlay>
        {activeApplication ? (
          <div className="opacity-80 rotate-2 scale-105 transition-transform cursor-grabbing">
            <ApplicationCard application={activeApplication} onEdit={onEditApplication} onDelete={handleDelete} onView={onViewApplication} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
