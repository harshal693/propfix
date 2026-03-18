import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  const { user } = useAuthStore();
  const dashMap = { tenant: '/tenant/dashboard', manager: '/manager/dashboard', contractor: '/contractor/dashboard' };
  const home = user ? (dashMap[user.role] || '/') : '/';

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="text-center max-w-sm">
        <div className="text-8xl font-black text-slate-200 mb-4 select-none">404</div>
        <h1 className="text-xl font-bold text-slate-800 mb-2">Page not found</h1>
        <p className="text-sm text-slate-500 mb-8">
          The page you're looking for doesn't exist or you don't have permission to view it.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => history.back()} className="btn-secondary">
            <ArrowLeft size={16} /> Go back
          </button>
          <Link to={home} className="btn-primary">
            <Home size={16} /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
