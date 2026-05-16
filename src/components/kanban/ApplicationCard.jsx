import { useDraggable } from '@dnd-kit/core';
import { Edit, Trash2 } from 'lucide-react';
import { format, isToday, isPast, differenceInDays } from 'date-fns';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export function ApplicationCard({ application, onEdit, onDelete, onView }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: application.id,
    data: { application },
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  const getStatusColor = (status) => {
    switch (status) {
      case 'Wishlist': return 'bg-purple-100 text-purple-700';
      case 'Applied': return 'bg-blue-100 text-blue-700';
      case 'Interview': return 'bg-yellow-100 text-yellow-700';
      case 'Offer': return 'bg-emerald-100 text-emerald-700';
      case 'Accepted': return 'bg-teal-100 text-teal-700';
      case 'Rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getInterviewBadge = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    let extraBadge = null;
    let extraColor = '';

    if (isToday(date)) {
      extraBadge = 'Today!';
      extraColor = 'bg-red-100 text-red-600';
    } else if (isPast(date)) {
      extraBadge = 'Past';
      extraColor = 'bg-slate-100 text-slate-600';
    } else {
      const diff = differenceInDays(date, new Date());
      if (diff <= 3 && diff > 0) {
        extraBadge = `In ${diff} days`;
        extraColor = 'bg-amber-100 text-amber-600';
      }
    }

    return (
      <div className="flex items-center gap-2 mb-2">
        <div className="flex items-center text-xs text-slate-500 font-medium">
          <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {format(date, 'MMM d, yyyy')}
        </div>
        {extraBadge && (
          <span className={clsx('text-[10px] px-1.5 py-0.5 rounded font-semibold', extraColor)}>
            {extraBadge}
          </span>
        )}
      </div>
    );
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onPointerUp={(e) => {
        // If not dragged (no large movement), trigger view
        if (!isDragging) {
           onView(application);
        }
      }}
      className={clsx(
        "bg-white border rounded-xl p-4 shadow-sm relative group cursor-grab active:cursor-grabbing hover:border-slate-300 transition-all duration-200 hover:-translate-y-1 hover:shadow-md",
        isDragging ? "opacity-50 ring-2 ring-blue-500 border-transparent shadow-lg z-50" : "border-slate-200"
      )}
      {...attributes}
      {...listeners}
    >
      <div className="flex justify-between items-start mb-1">
        <h3 className="font-semibold text-slate-900">{application.company_name}</h3>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity absolute right-4 top-4">
          <button 
            onPointerDown={(e) => { e.stopPropagation(); onEdit(application); }}
            className="p-1 hover:bg-slate-100 rounded text-slate-500"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button 
            onPointerDown={(e) => { e.stopPropagation(); onDelete(application.id); }}
            className="p-1 hover:bg-red-50 rounded text-red-500"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <p className="text-sm text-slate-600 mb-3">{application.job_title}</p>
      
      {getInterviewBadge(application.interview_date)}
      
      <div className="flex items-center justify-between mt-auto pt-2">
        <span className={clsx("text-xs px-2.5 py-1 rounded-full font-medium inline-block", getStatusColor(application.status))}>
          {application.status}
        </span>
        <span className="text-xs text-slate-400">
          {application.date_applied}
        </span>
      </div>

      {application.notes && (
        <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 line-clamp-2">
          {application.notes}
        </div>
      )}
    </div>
  );
}
