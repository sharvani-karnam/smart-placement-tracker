import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import API from '../services/api.js';
import { 
  Building2, Plus, Search, Filter, Edit3, Trash2, Link, Save, Briefcase, Calendar, 
  MapPin, CheckCircle, Clock, AlertCircle, RefreshCw, Star, Info
} from 'lucide-react';

export const Dashboard = () => {
  const { user, updateProfile } = useAuth();
  
  // Profile settings state
  const [resumeUrl, setResumeUrl] = useState(user?.resumeUrl || '');
  const [skillsStr, setSkillsStr] = useState((user?.skills || []).join(', '));
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  // Job applications state
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({ total: 0, applied: 0, oaCleared: 0, interview: 0, selected: 0, rejected: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [fetchLoading, setFetchLoading] = useState(true);

  // Modal / Form state for Add/Edit
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedAppId, setSelectedAppId] = useState(null);
  
  const [formCompany, setFormCompany] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formPackage, setFormPackage] = useState('');
  const [formStatus, setFormStatus] = useState('Applied');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Fetch all applications and metrics
  const fetchDashboardData = async () => {
    try {
      setFetchLoading(true);
      const statsRes = await API.get('/student/stats');
      setStats(statsRes.data.stats);

      const appsRes = await API.get('/student/applications', {
        params: { search, status: statusFilter }
      });
      setApplications(appsRes.data.applications);
    } catch (err) {
      console.error('Failed to load dashboard logs:', err);
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [search, statusFilter]);

  // Handle student portfolio update
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const skillsArray = skillsStr.split(',').map(s => s.trim()).filter(Boolean);
      await updateProfile(resumeUrl, skillsArray);
      setProfileMsg({ type: 'success', text: 'Portfolio updated successfully! Check your ATS score now.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message || 'Failed to update resume details' });
    } finally {
      setProfileSaving(false);
    }
  };

  // Open modal in Add mode
  const openAddModal = () => {
    setModalMode('add');
    setSelectedAppId(null);
    setFormCompany('');
    setFormRole('');
    setFormPackage('');
    setFormStatus('Applied');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormNotes('');
    setFormError('');
    setShowModal(true);
  };

  // Open modal in Edit mode
  const openEditModal = (app) => {
    setModalMode('edit');
    setSelectedAppId(app._id || app.id);
    setFormCompany(app.companyName);
    setFormRole(app.role);
    setFormPackage(app.package);
    setFormStatus(app.status);
    setFormDate(app.applicationDate || new Date().toISOString().split('T')[0]);
    setFormNotes(app.notes || '');
    setFormError('');
    setShowModal(true);
  };

  // Handle log submission (Add or Edit)
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSubmitting(true);

    const payload = {
      companyName: formCompany,
      role: formRole,
      package: formPackage,
      status: formStatus,
      applicationDate: formDate,
      notes: formNotes
    };

    try {
      if (modalMode === 'add') {
        await API.post('/student/applications', payload);
      } else {
        await API.put(`/student/applications/${selectedAppId}`, payload);
      }
      setShowModal(false);
      fetchDashboardData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Action failed');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Delete log check
  const handleDeleteCheck = async (id) => {
    if (window.confirm('Are you sure you want to delete this job application entry?')) {
      try {
        await API.delete(`/student/applications/${id}`);
        fetchDashboardData();
      } catch (err) {
        alert('Failed to delete app entry');
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Selected':
        return <span className="px-2.5 py-1 text-xs font-bold bg-emerald-100 text-emerald-800 rounded-full flex items-center space-x-1 w-fit"><CheckCircle className="h-3 w-3" /> <span>Selected</span></span>;
      case 'OA Cleared':
        return <span className="px-2.5 py-1 text-xs font-bold bg-teal-100 text-teal-800 rounded-full flex items-center space-x-1 w-fit"><Star className="h-3 w-3" /> <span>OA Cleared</span></span>;
      case 'Interview':
        return <span className="px-2.5 py-1 text-xs font-bold bg-amber-100 text-amber-800 rounded-full flex items-center space-x-1 w-fit"><Clock className="h-3 w-3" /> <span>Interview</span></span>;
      case 'Rejected':
        return <span className="px-2.5 py-1 text-xs font-bold bg-rose-100 text-rose-800 rounded-full flex items-center space-x-1 w-fit"><AlertCircle className="h-3 w-3" /> <span>Rejected</span></span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-bold bg-slate-100 text-slate-800 rounded-full flex items-center space-x-1 w-fit"><span>Applied</span></span>;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-2" id="student-dashboard-page">
      {/* Title & Headers */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Student Drive Dashboard</h1>
          <p className="text-sm text-slate-500">Track and update your personal on-campus applications profile and review drive selections.</p>
        </div>
        <button
          onClick={openAddModal}
          id="add-app-btn"
          className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-slate-900 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-indigo-600/10 shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Application Log</span>
        </button>
      </div>

      {/* Grid of Placement Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Applications</span>
          <span className="text-2xl font-bold text-slate-800 mt-2">{stats.total}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Applied</span>
          <span className="text-2xl font-bold text-slate-600 mt-2">{stats.applied}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">OA Cleared</span>
          <span className="text-2xl font-bold text-teal-600 mt-2">{stats.oaCleared}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Interview Stage</span>
          <span className="text-2xl font-bold text-amber-600 mt-2">{stats.interview}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Selected Offers</span>
          <span className="text-2xl font-bold text-emerald-600 mt-2">{stats.selected}</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Rejected</span>
          <span className="text-2xl font-bold text-rose-600 mt-2">{stats.rejected}</span>
        </div>
      </div>

      {/* Student Dossier Portfolio Segment */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Star className="h-5 w-5 text-indigo-500" />
          <h2 className="text-base font-bold text-slate-900">My Student Dossier / Portfolio Settings</h2>
        </div>
        <form onSubmit={handleProfileSave} className="space-y-4">
          {profileMsg.text && (
            <div id="profile-msg" className={`p-3 rounded-lg text-xs leading-5 border ${
              profileMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}>
              {profileMsg.text}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Google Drive Resume URL
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                  <Link className="h-4 w-4" />
                </span>
                <input
                  type="url"
                  placeholder="https://drive.google.com/file/d/..."
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Technical Skills (Comma separated)
              </label>
              <input
                type="text"
                placeholder="React, Node.js, Express, MongoDB, JavaScript, Git, REST API"
                value={skillsStr}
                onChange={(e) => setSkillsStr(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>
          <button
            type="submit"
            id="save-profile-btn"
            disabled={profileSaving}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-colors shrink-0 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{profileSaving ? 'Saving...' : 'Update Student Portfolio'}</span>
          </button>
        </form>
      </div>

      {/* Applications Register logs */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Registry header controls */}
        <div className="p-5 border-b border-slate-250 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-base font-bold text-slate-900">Logged Applications Pipeline</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                <Search className="h-4 w-4" />
              </span>
              <input
                id="search-input"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company or role..."
                className="w-full sm:w-64 pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>
            <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
              <Filter className="h-4 w-4 text-slate-400" />
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent border-none text-sm font-medium focus:outline-none text-slate-600"
              >
                <option value="All">All Statuses</option>
                <option value="Applied">Applied</option>
                <option value="OA Cleared">OA Cleared</option>
                <option value="Interview">Interview</option>
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dynamic Table list */}
        {fetchLoading ? (
          <div className="flex items-center justify-center py-16 text-slate-400 flex-col space-y-2">
            <RefreshCw className="h-6 w-6 animate-spin text-indigo-500" />
            <span className="text-sm font-medium">Syncing applications pipeline...</span>
          </div>
        ) : applications.length === 0 ? (
          <div className="py-16 text-center">
            <Building2 className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">No applications matched</h3>
            <p className="text-xs text-slate-500 mt-1">Add a new placement application log to initiate tracking.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse table-auto">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Target Role</th>
                  <th className="px-6 py-4">Package (CTC)</th>
                  <th className="px-6 py-4">Tracking Status</th>
                  <th className="px-6 py-4">Application Date</th>
                  <th className="px-6 py-4">Progress Details</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150">
                {applications.map((app) => (
                  <tr key={app._id || app.id} className="hover:bg-slate-50/50 transition-colors text-sm">
                    <td className="px-6 py-4 font-bold text-slate-900 flex items-center space-x-2">
                      <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
                      <span>{app.companyName}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">{app.role}</td>
                    <td className="px-6 py-4 text-indigo-600 font-bold">{app.package}</td>
                    <td className="px-6 py-4">{getStatusBadge(app.status)}</td>
                    <td className="px-6 py-4 text-slate-500 text-xs font-medium font-mono">{app.applicationDate || 'N/A'}</td>
                    <td className="px-6 py-4 text-slate-500 max-w-xs truncate text-xs" title={app.notes}>
                      {app.notes || <em className="text-slate-300">No milestone details recorded</em>}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center space-x-2.5">
                        <button
                          onClick={() => openEditModal(app)}
                          className="p-1 px-2.5 text-xs font-bold border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-indigo-600 text-slate-600 bg-white transition-colors"
                          title="Edit applications milestone"
                        >
                          <Edit3 className="h-3 w-3 inline mr-1" /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteCheck(app._id || app.id)}
                          className="p-1 px-2.5 text-xs font-bold border border-rose-100 rounded-lg hover:bg-rose-50 hover:text-rose-600 text-rose-500 bg-white transition-colors"
                          title="Purge application row"
                        >
                          <Trash2 className="h-3 w-3 inline mr-1" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Application Log Modal Popup */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-150 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <span className="font-bold text-base">
                {modalMode === 'add' ? 'Add Application Log' : 'Edit Application Entry'}
              </span>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white transition-colors bg-transparent border-0 cursor-pointer font-bold text-xl"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {formError && (
                <div id="modal-error" className="flex items-center space-x-2 bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2.5 rounded-lg text-xs leading-none">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Company Name</label>
                  <input
                    id="form-company"
                    type="text"
                    required
                    placeholder="Cognizant"
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Target Role</label>
                  <input
                    id="form-role"
                    type="text"
                    required
                    placeholder="Associate Developer"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Package (e.g. 8.5 LPA)</label>
                  <input
                    id="form-package"
                    type="text"
                    required
                    placeholder="8.5 LPA"
                    value={formPackage}
                    onChange={(e) => setFormPackage(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Application Date</label>
                  <input
                    id="form-date"
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Application Tracking Status</label>
                <select
                  id="form-status"
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="Applied">Applied</option>
                  <option value="OA Cleared">OA Cleared</option>
                  <option value="Interview">Interview</option>
                  <option value="Selected">Selected</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Milestone Progress Notes / Feedback</label>
                <textarea
                  id="form-notes"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  rows="3"
                  placeholder="Verify key concepts on distributed caching, React hooks, or resume matching."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-bold transition-colors cursor-pointer bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="submit-modal-form-btn"
                  disabled={formSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-750 font-bold text-white rounded-xl text-xs shadow-md transition-all cursor-pointer"
                >
                  {formSubmitting ? 'Saving...' : 'Save Log Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
