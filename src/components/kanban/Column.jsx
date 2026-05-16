import { useDroppable } from '@dnd-kit/core';
import { ApplicationCard } from './ApplicationCard';
import clsx from 'clsx';

export function Column({ id, title, applications, onEdit, onDelete, onView }) {
  const { isOver, setNodeRef } = useDroppable({
    id,
  });

  const getBorderColor = (statusId) => {
    switch (statusId) {
      case 'Wishlist': return 'border-t-purple-400 bg-purple-50/50';
      case 'Applied': return 'border-t-blue-400 bg-blue-50/50';
      case 'Interview': return 'border-t-amber-400 bg-amber-50/50';
      case 'Offer': return 'border-t-indigo-400 bg-indigo-50/50';
      case 'Accepted': return 'border-t-emerald-400 bg-emerald-50/50';
      case 'Rejected': return 'border-t-red-400 bg-red-50/50';
      default: return 'border-t-slate-200 bg-slate-50';
    }
  };

  return (
    <div className={clsx("flex flex-col h-full w-[320px] flex-shrink-0 rounded-xl border-t-4 p-2", getBorderColor(id))}>
      <div className="flex items-center justify-between mb-2 mt-1 px-2">
        <h2 className="text-[16px] font-semibold text-slate-800 flex items-center gap-2">
          {title}
        </h2>
        {applications.length > 0 && (
          <span className="text-xs font-medium shrink-0 bg-white border border-slate-200 text-slate-500 py-0.5 px-2 rounded-full">
            {applications.length}
          </span>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={clsx(
          "flex-1 overflow-y-auto custom-scrollbar rounded-xl p-2 min-h-[150px] transition-colors",
          isOver ? "bg-slate-100" : "bg-transparent",
          applications.length === 0 && !isOver && "border border-dashed border-slate-200"
        )}
      >
        <div className="flex flex-col gap-3">
          {applications.map((app) => (
            <ApplicationCard
              key={app.id}
              application={app}
              onEdit={onEdit}
              onDelete={onDelete}
              onView={onView}
            />
          ))}
          {applications.length === 0 && !isOver && (
            <div className="text-sm text-slate-400 text-center py-8">
              No applications
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
