import { Search } from 'lucide-react';
import { useJobStore } from '../../store/useJobStore';

export default function SearchFilter() {
  const { searchTerm, setSearchTerm, statusFilter, setStatusFilter } = useJobStore();

  const statuses = ['All Status', 'Wishlist', 'Applied', 'Interview', 'Offer', 'Accepted', 'Rejected'];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-2 mb-8 flex items-center justify-between">
      <div className="flex items-center flex-1 px-3 border-r border-slate-200">
        <Search className="w-5 h-5 text-slate-400 mr-2" />
        <input
          type="text"
          placeholder="Search by company or role..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent border-none focus:outline-none text-sm py-2 placeholder-slate-400"
        />
      </div>
      
      <div className="px-4 flex items-center gap-3">
        <span className="text-sm font-medium text-slate-500">Filter:</span>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
        >
          {statuses.map(status => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
