import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LayoutDashboard, FileCheck, Briefcase, Users, FileText } from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();

  if (!user) return null;

  const isStudent = user.role === 'student';
  const isAdmin = user.role === 'admin';

  return (
    <aside id="app-sidebar" className="w-64 bg-slate-800 text-slate-300 min-h-[calc(100vh-73px)] border-r border-slate-700/60 p-4 flex flex-col justify-between">
      <div className="space-y-6">
        <div>
          <h3 className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3">
            Core Command Deck
          </h3>
          <nav className="space-y-1">
            {isStudent && (
              <>
                <NavLink
                  to="/"
                  id="side-tab-student-dash"
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                        : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'
                    }`
                  }
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>My Applications</span>
                </NavLink>

                <NavLink
                  to="/ats"
                  id="side-tab-student-ats"
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                        : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'
                    }`
                  }
                >
                  <FileCheck className="h-4 w-4" />
                  <span>ATS Resume Review</span>
                </NavLink>
              </>
            )}

            {isAdmin && (
              <>
                <NavLink
                  to="/"
                  id="side-tab-admin-dash"
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                        : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'
                    }`
                  }
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Admin Panel Overview</span>
                </NavLink>

                <NavLink
                  to="/students"
                  id="side-tab-admin-students"
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                        : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'
                    }`
                  }
                >
                  <Users className="h-4 w-4" />
                  <span>Student Directory</span>
                </NavLink>
              </>
            )}

            <NavLink
              to="/opportunities"
              id="side-tab-opportunities"
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                    : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'
                }`
              }
            >
              <Briefcase className="h-4 w-4" />
              <span>Campus Drives</span>
            </NavLink>
          </nav>
        </div>
      </div>

      <div className="border-t border-slate-700/50 pt-4 mt-auto">
        <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-700/40 text-center">
          <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider mb-1">
            System Node Status
          </p>
          <div className="flex items-center justify-center space-x-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-mono text-emerald-400">Memory DB Fallback Ready</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
