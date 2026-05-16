import { useJobStore } from '../../store/useJobStore';
import { FileText, Calendar, TrendingUp } from 'lucide-react';

export default function Stats() {
  const applications = useJobStore((state) => state.applications);
  
  const totalApplied = applications.filter(app => app.status !== 'Wishlist').length;
  const interviews = applications.filter(app => app.status === 'Interview').length;
  const offers = applications.filter(app => app.status === 'Offer' || app.status === 'Accepted').length;
  
  const offerRate = totalApplied > 0 ? Math.round((offers / totalApplied) * 100) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
        <div className="bg-blue-50 p-3 rounded-lg">
          <FileText className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <div className="text-2xl font-semibold text-slate-900">{totalApplied}</div>
          <div className="text-sm text-slate-500 font-medium">Total Applied</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
        <div className="bg-amber-50 p-3 rounded-lg">
          <Calendar className="w-6 h-6 text-amber-500" />
        </div>
        <div>
          <div className="text-2xl font-semibold text-slate-900">{interviews}</div>
          <div className="text-sm text-slate-500 font-medium">Interviews</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
        <div className="bg-emerald-50 p-3 rounded-lg">
          <TrendingUp className="w-6 h-6 text-emerald-500" />
        </div>
        <div>
          <div className="text-2xl font-semibold text-slate-900">{offerRate}%</div>
          <div className="text-sm text-slate-500 font-medium">Offer Rate</div>
        </div>
      </div>
    </div>
  );
}
