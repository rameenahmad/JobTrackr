import { Trash2 } from 'lucide-react';

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, applicationName }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden p-6 text-center">
        <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-red-100 mb-4">
          <Trash2 className="h-7 w-7 text-red-600" />
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">Delete Application</h3>
        <p className="text-sm text-slate-500 mb-6 px-2">
          Are you sure you want to delete the <span className="font-semibold text-slate-800">"{applicationName}"</span> card? This action cannot be undone.
        </p>
        
        <div className="flex gap-3 w-full">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 font-medium rounded-xl hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 bg-red-600 text-white font-medium rounded-xl shadow-sm hover:bg-red-700 hover:shadow-lg hover:shadow-red-600/40 transition-all"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
