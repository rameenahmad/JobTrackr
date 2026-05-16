import { useState, useEffect } from 'react';
import { useJobStore } from '../../store/useJobStore';
import { format } from 'date-fns';

export default function ApplicationModal({ isOpen, onClose, editApp, isViewOnly }) {
  const { addApplication, editApplication } = useJobStore();
  
  const [formData, setFormData] = useState({
    company_name: '',
    job_title: '',
    status: 'Wishlist',
    location: '',
    salary_min: '',
    salary_max: '',
    notes: '',
    date_applied: format(new Date(), 'yyyy-MM-dd'),
    interview_date: '',
  });

  useEffect(() => {
    if (editApp) {
      setFormData({
        ...editApp,
        salary_min: editApp.salary_min || '',
        salary_max: editApp.salary_max || '',
        interview_date: editApp.interview_date || '',
      });
    } else {
      setFormData({
        company_name: '',
        job_title: '',
        status: 'Wishlist',
        location: '',
        salary_min: '',
        salary_max: '',
        notes: '',
        date_applied: format(new Date(), 'yyyy-MM-dd'),
        interview_date: '',
      });
    }
  }, [editApp, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editApp) {
      editApplication(editApp.id, formData);
    } else {
      addApplication(formData);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">
            {isViewOnly ? 'Application Details' : editApp ? 'Edit Application' : 'Add Application'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          <form id="app-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <label className="text-sm font-medium text-slate-700">Company Name *</label>
                <input
                  required
                  type="text"
                  value={formData.company_name}
                  onChange={e => setFormData({...formData, company_name: e.target.value})}
                  disabled={isViewOnly}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-slate-50"
                  placeholder="e.g. Acme Corp"
                />
              </div>

              <div className="space-y-1.5 col-span-2 text-left">
                <label className="text-sm font-medium text-slate-700">Job Title *</label>
                <input
                  required
                  type="text"
                  value={formData.job_title}
                  onChange={e => setFormData({...formData, job_title: e.target.value})}
                  disabled={isViewOnly}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-slate-50"
                  placeholder="e.g. Frontend Developer"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Status</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value})}
                  disabled={isViewOnly}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white disabled:bg-slate-50 disabled:text-slate-500"
                >
                  {['Wishlist', 'Applied', 'Interview', 'Offer', 'Accepted', 'Rejected'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  disabled={isViewOnly}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-50"
                  placeholder="e.g. Remote, NY"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 text-left w-full flex">Date Applied</label>
                <input
                  type="date"
                  value={formData.date_applied}
                  onChange={e => setFormData({...formData, date_applied: e.target.value})}
                  disabled={isViewOnly}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-50"
                />
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 flex text-left w-full">Interview Date (Optional)</label>
                <input
                  type="date"
                  value={formData.interview_date}
                  onChange={e => setFormData({...formData, interview_date: e.target.value})}
                  disabled={isViewOnly}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-50"
                />
              </div>

              <div className="space-y-1.5 col-span-2">
                <label className="text-sm font-medium text-slate-700">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  disabled={isViewOnly}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none min-h-[80px] disabled:bg-slate-50"
                  placeholder="Any additional details..."
                />
              </div>
            </div>
          </form>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-3 rounded-b-xl">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            {isViewOnly ? 'Close' : 'Cancel'}
          </button>
          {!isViewOnly && (
            <button
              type="submit"
              form="app-form"
              className="px-4 py-2 font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              {editApp ? 'Save Changes' : 'Add Application'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
