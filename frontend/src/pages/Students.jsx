import React, { useState, useEffect } from 'react';
import API from '../services/api.js';
import { 
  Users, Search, Trash2, ArrowRight, FileText, AlertCircle, RefreshCw, Check, Link, Info, ShieldAlert
} from 'lucide-react';

export const Students = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await API.get('/admin/students');
      setStudents(response.data.students || []);
    } catch (err) {
      setError('Failed to retrieve the college candidate rosters.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleDeleteStudent = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this student candidate and all their related job applications log records? This cannot be undone.')) {
      try {
        await API.delete(`/admin/students/${id}`);
        fetchStudents();
      } catch (err) {
        alert(err.response?.data?.message || 'Action rejected');
      }
    }
  };

  // Filter students based on keyword search
  const filteredStudents = students.filter(student => {
    const q = search.toLowerCase();
    const matchesName = student.name.toLowerCase().includes(q);
    const matchesEmail = student.email.toLowerCase().includes(q);
    const matchesSkills = (student.skills || []).some(s => s.toLowerCase().includes(q));
    return matchesName || matchesEmail || matchesSkills;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-2" id="students-directory-page">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Active Students Directory</h1>
          <p className="text-sm text-slate-500 font-sans">Training & Placement Officers (TPO) student roster database: browse details, verify resumes, and inspect skill stacks.</p>
        </div>
        <button
          onClick={fetchStudents}
          className="flex items-center space-x-1.5 text-xs font-semibold px-4 py-2 hover:bg-slate-50 border border-slate-250 text-slate-600 bg-white rounded-xl transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Sync Student Roster</span>
        </button>
      </div>

      {/* Database Search header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
            <Search className="h-4 w-4" />
          </span>
          <input
            id="student-search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student names, emails, or skill tags..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
          />
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Total Directory Cache: <span className="font-bold text-indigo-600">{filteredStudents.length} candidates found</span>
        </div>
      </div>

      {/* Main Student Cards Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400">
          <RefreshCw className="h-8 w-8 animate-spin text-indigo-500 mb-3" />
          <span className="text-sm font-semibold">Pulling active university profiles...</span>
        </div>
      ) : error ? (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center space-x-2.5">
          <AlertCircle className="h-5 w-5" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-16 text-center">
          <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-base font-bold text-slate-800">No student profiles matched</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">No candidate names or profiles match your query tags inside memory.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((student) => (
            <div 
              key={student.id || student._id} 
              className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all p-6 flex flex-col justify-between space-y-5"
            >
              {/* Profile Card details */}
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-snug">{student.name}</h2>
                    <span className="text-xs text-slate-400 font-medium tracking-tight block mt-0.5">{student.email}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteStudent(student.id || student._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50/60 transition-colors"
                    title="Purge student profile"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Google Drive links verified */}
                {student.resumeUrl ? (
                  <a
                    href={student.resumeUrl}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-emerald-50 border border-emerald-150 rounded-xl text-xs flex items-center justify-between text-emerald-800 hover:bg-emerald-100/75 transition-colors font-semibold"
                  >
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span>Resume Link Active</span>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <div className="p-2.5 bg-slate-50 border border-slate-150 rounded-xl text-xs flex items-center col-span-2 text-slate-500 italic">
                    <AlertCircle className="h-4 w-4 text-slate-400 shrink-0 mr-2" />
                    <span>No active resume URL listed</span>
                  </div>
                )}

                {/* Candidate Skill Set */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Student Skill Stack</span>
                  {student.skills && student.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {student.skills.map((skill) => (
                        <span 
                          key={skill} 
                          className="px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 rounded-md text-xs font-semibold lowercase"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 italic block">No active tag skills listed in dossier.</span>
                  )}
                </div>
              </div>

              {/* Timestamp info */}
              <div className="pt-3 border-t border-slate-100 text-[10px] text-slate-400 font-mono flex justify-between items-center">
                <span>Account Created:</span>
                <span>{student.createdAt ? new Date(student.createdAt).toLocaleDateString() : 'N/A'}</span>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Students;
