import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import API from '../services/api.js';
import { 
  Briefcase, Plus, Calendar, AlertTriangle, Users, Trash2, ArrowRight, Building2, Check,
  AlertCircle, ChevronRight, Bookmark, Sparkles, HelpCircle, CheckCircle, RefreshCw
} from 'lucide-react';

export const Opportunities = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add drive form / modal state
  const [showModal, setShowModal] = useState(false);
  const [formCompany, setFormCompany] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formPackage, setFormPackage] = useState('');
  const [formEligibility, setFormEligibility] = useState('');
  const [formDetails, setFormDetails] = useState('');
  const [formDeadline, setFormDeadline] = useState('');
  const [formError, setFormError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Success flash messages
  const [flashMsg, setFlashMsg] = useState({ id: null, type: '', text: '' });

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await API.get('/admin/opportunities');
      setOpportunities(response.data.opportunities || []);
    } catch (err) {
      setError('Failed to retrieve recruitment drives list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const handleCreateDrive = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSubmitting(true);

    const payload = {
      companyName: formCompany,
      role: formRole,
      package: formPackage,
      eligibility: formEligibility,
      details: formDetails,
      deadline: formDeadline
    };

    try {
      await API.post('/admin/opportunities', payload);
      setShowModal(false);
      // Reset fields
      setFormCompany('');
      setFormRole('');
      setFormPackage('');
      setFormEligibility('');
      setFormDetails('');
      setFormDeadline('');
      fetchOpportunities();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to list recruitment drive.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteDrive = async (id) => {
    if (window.confirm('Are you sure you want to archive this recruitment drive?')) {
      try {
        await API.delete(`/admin/opportunities/${id}`);
        fetchOpportunities();
      } catch (err) {
        alert('Failed to delete drive listing');
      }
    }
  };

  // Student convenient 'One-Click Quick Log Application' feature
  const handleQuickApply = async (opp) => {
    try {
      setFlashMsg({ id: opp._id || opp.id, type: 'loading', text: 'Logging...' });
      
      const payload = {
        companyName: opp.companyName,
        role: opp.role,
        package: opp.package,
        status: 'Applied',
        applicationDate: new Date().toISOString().split('T')[0],
        notes: `Quick-logged directly from campus drive list. Eligibility: ${opp.eligibility}`
      };

      await API.post('/student/applications', payload);
      setFlashMsg({ 
        id: opp._id || opp.id, 
        type: 'success', 
        text: 'Applied! Track on your home dashboard.' 
      });
      setTimeout(() => setFlashMsg({ id: null, type: '', text: '' }), 5000);
    } catch (err) {
      setFlashMsg({ 
        id: opp._id || opp.id, 
        type: 'error', 
        text: err.response?.data?.message || 'Already logged' 
      });
      setTimeout(() => setFlashMsg({ id: null, type: '', text: '' }), 5000);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-2" id="opportunities-page">
      {/* Page Header elements */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Active Campus Placement Drives</h1>
          <p className="text-sm text-slate-500">
            {isAdmin 
              ? 'Institutional Placement Office dashboard: publish and schedule active eligibility calendars.' 
              : 'Browse active company criteria. Quick-apply to sync opportunities instantly.'}
          </p>
        </div>
        
        {isAdmin && (
          <button
            onClick={() => setShowModal(true)}
            id="add-drive-btn"
            className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-slate-900 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-indigo-600/10 shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create Opportunity Drive</span>
          </button>
        )}
      </div>

      {/* Main drive grid listing */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400">
          <RefreshCw className="h-8 w-8 animate-spin text-indigo-500 mb-3" />
          <span className="text-sm font-semibold font-sans">Syncing active drive calendar...</span>
        </div>
      ) : error ? (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center space-x-2.5">
          <AlertCircle className="h-5 w-5" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      ) : opportunities.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-16 text-center">
          <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4 animate-pulse" />
          <h3 className="text-base font-bold text-slate-800">No recruitment drives posted</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">University training placement cell calendars are currently clear. Check back later for updates.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunities.map((opp) => (
            <div 
              key={opp._id || opp.id} 
              className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all p-6 flex flex-col justify-between space-y-5"
            >
              {/* Header card meta info */}
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-150 rounded-md uppercase tracking-wider">
                      {opp.package}
                    </span>
                    <h2 className="text-lg font-bold text-slate-900 mt-2 flex items-center space-x-1.5">
                      <Building2 className="h-5 w-5 text-slate-400 shrink-0" />
                      <span className="truncate">{opp.companyName}</span>
                    </h2>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => handleDeleteDrive(opp._id || opp.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Archive recruitment drive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm text-slate-600">
                    <Briefcase className="h-4 w-4 text-slate-400 shrink-0" />
                    <span className="font-semibold">{opp.role}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-lg py-1 px-2 w-fit">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span className="font-semibold">Deadline: {opp.deadline}</span>
                  </div>
                </div>

                {/* Eligibility requirements */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-150 space-y-1 text-xs">
                  <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">Eligibility Requirements</span>
                  <p className="text-slate-700 font-semibold leading-relaxed">{opp.eligibility}</p>
                </div>

                {/* Role Description details */}
                <div className="text-xs text-slate-500 leading-relaxed max-w-sm">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block mb-0.5">Role Guidelines</span>
                  <p className="line-clamp-3" title={opp.details}>{opp.details || 'No detailed brief available.'}</p>
                </div>
              </div>

              {/* Action operations buttons */}
              {!isAdmin && (
                <div className="pt-2 border-t border-slate-100 flex flex-col space-y-2">
                  {flashMsg.id === (opp._id || opp.id) ? (
                    <div className={`p-2 rounded-xl text-center text-xs font-bold border transition-all ${
                      flashMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                      flashMsg.type === 'loading' ? 'bg-slate-50 border-slate-200 text-slate-600 animate-pulse' :
                      'bg-rose-50 border-rose-250 text-rose-800'
                    }`}>
                      {flashMsg.text}
                    </div>
                  ) : (
                    <button
                      onClick={() => handleQuickApply(opp)}
                      className="w-full py-2 bg-slate-900 border border-slate-850 hover:bg-slate-800 hover:text-white text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1"
                    >
                      <span>Log Application to Pipeline</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Admin Add Opportunity Drive Modal Popup */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-150 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <span className="font-bold text-base">Create Recruitment Opportunity Drive</span>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white transition-colors bg-transparent border-0 cursor-pointer font-bold text-xl"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateDrive} className="p-6 space-y-4">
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
                    id="opp-company"
                    type="text"
                    required
                    placeholder="Microsoft Tech"
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Target Role</label>
                  <input
                    id="opp-role"
                    type="text"
                    required
                    placeholder="Software Engineer"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Salary Package (e.g. 22 LPA)</label>
                  <input
                    id="opp-package"
                    type="text"
                    required
                    placeholder="22 LPA"
                    value={formPackage}
                    onChange={(e) => setFormPackage(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Drive Deadline</label>
                  <input
                    id="opp-deadline"
                    type="date"
                    required
                    value={formDeadline}
                    onChange={(e) => setFormDeadline(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Eligibility Criteria</label>
                <input
                  id="opp-eligibility"
                  type="text"
                  required
                  placeholder="CGPA > 8.0, 0 Active backlogs (Core Branches only)"
                  value={formEligibility}
                  onChange={(e) => setFormEligibility(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Role Brief description details</label>
                <textarea
                  id="opp-details"
                  value={formDetails}
                  onChange={(e) => setFormDetails(e.target.value)}
                  rows="3"
                  placeholder="Core engineering role focusing on algorithmic efficiency, REST web services, and cloud server scaling concepts."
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
                  id="submit-opp-form-btn"
                  disabled={formSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-750 font-bold text-white rounded-xl text-xs shadow-md transition-all cursor-pointer"
                >
                  {formSubmitting ? 'Posting...' : 'Publish Drive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Opportunities;
