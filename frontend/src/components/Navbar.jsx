import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { LogOut, User as UserIcon, Shield } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav id="app-navbar" className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shadow-md">
      <div className="flex items-center space-x-3">
        <div className="bg-indigo-600 p-2 rounded-lg text-white">
          <Shield className="h-5 w-5" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-lg tracking-tight">Smart Placement Tracker</span>
          <span className="text-xs text-indigo-400 font-medium">College Capstone Dashboard</span>
        </div>
      </div>

      {user && (
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3 bg-slate-800/60 px-4 py-1.5 rounded-full border border-slate-700/80">
            <UserIcon className="h-4 w-4 text-slate-400" />
            <div className="flex flex-col items-start leading-none">
              <span className="text-xs font-semibold text-slate-200">{user.name}</span>
              <span className="text-[10px] uppercase font-bold text-indigo-400 mt-0.5">
                {user.role === 'admin' ? 'Placement Officer (Admin)' : 'Candidate (Student)'}
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            id="nav-logout-btn"
            className="flex items-center space-x-2 text-slate-400 hover:text-rose-400 transition-colors text-sm font-medium py-1 px-3 rounded-lg hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
