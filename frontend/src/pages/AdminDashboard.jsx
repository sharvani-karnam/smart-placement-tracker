import React, { useState, useEffect } from 'react';
import API from '../services/api.js';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  Users, Briefcase, CheckCircle, Percent, BarChart3, TrendingUp, AlertCircle, RefreshCw 
} from 'lucide-react';

export const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [metrics, setMetrics] = useState({ totalStudents: 0, totalApplications: 0, totalOffers: 0, placementPercentage: 0 });
  const [charts, setCharts] = useState({ statusCounts: {}, funnel: [] });

  const fetchOverview = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await API.get('/admin/overview');
      setMetrics(response.data.metrics);
      setCharts(response.data.charts);
    } catch (err) {
      setError('Failed to fetch Placement Cell overview details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  // Format Recharts data structures
  const getPieData = () => {
    if (!charts.statusCounts) return [];
    return Object.entries(charts.statusCounts).map(([status, count]) => ({
      name: status,
      value: count
    })).filter(item => item.value > 0);
  };

  const COLORS = ['#64748b', '#0d9488', '#d97706', '#e11d48', '#10b981']; // slate, teal, amber, rose, emerald

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-2" id="admin-dashboard-page">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Administrative Insights Panel</h1>
          <p className="text-sm text-slate-500">Live operational review of college training & placement milestones, candidate funnels, and hire rates.</p>
        </div>
        <button
          onClick={fetchOverview}
          className="flex items-center space-x-1.5 text-xs font-semibold px-4 py-2 hover:bg-slate-50 border border-slate-250 text-slate-600 bg-white rounded-xl transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Sync Analytics</span>
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400">
          <RefreshCw className="h-8 w-8 animate-spin text-indigo-500 mb-3" />
          <span className="text-sm font-semibold">Generating real-time statistical models...</span>
        </div>
      ) : error ? (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center space-x-2.5">
          <AlertCircle className="h-5 w-5" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      ) : (
        <>
          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
              <div className="bg-indigo-50 text-indigo-600 p-3.5 rounded-xl">
                <Users className="h-6 w-6" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Total Students</span>
                <span className="text-2xl font-bold text-slate-800 block">{metrics.totalStudents}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
              <div className="bg-slate-100 text-slate-600 p-3.5 rounded-xl">
                <Briefcase className="h-6 w-6" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Logged Applications</span>
                <span className="text-2xl font-bold text-slate-800 block">{metrics.totalApplications}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
              <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl">
                <CheckCircle className="h-6 w-6" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Placement Offers</span>
                <span className="text-2xl font-bold text-slate-800 block">{metrics.totalOffers}</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex items-center space-x-4">
              <div className="bg-teal-50 text-teal-600 p-3.5 rounded-xl">
                <Percent className="h-6 w-6" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Placement Clearance Rate</span>
                <span className="text-2xl font-bold text-slate-800 block">{metrics.placementPercentage}%</span>
              </div>
            </div>
          </div>

          {/* Graphics Plots Segment */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Plot A: Placement Funnel stage */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-indigo-500" />
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Placement Recruitment Funnel</h2>
              </div>
              <p className="text-xs text-slate-400">Total active candidates progressing safely across major screening barriers.</p>
              
              <div className="h-80 w-full pt-4">
                {charts.funnel && charts.funnel.some(f => f.count > 0) ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts.funnel} layout="vertical" margin={{ left: 10, right: 30, top: 10, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                      <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                      <YAxis dataKey="stage" type="category" stroke="#94a3b8" fontSize={11} width={110} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#f8fafc' }}
                        itemStyle={{ color: '#38bdf8' }}
                      />
                      <Bar dataKey="count" fill="#4f46e5" radius={[0, 8, 8, 0]} name="Candidates Count" maxBarSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-350 text-xs italic">
                    Log student application milestone stages to map recruitment funnel
                  </div>
                )}
              </div>
            </div>

            {/* Plot B: Status Pie chart distribution */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5 text-indigo-500" />
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Application Status Distribution</h2>
              </div>
              <p className="text-xs text-slate-400">Segmented breakdown of candidate shares by active logging statuses.</p>
              
              <div className="h-80 w-full flex flex-col md:flex-row items-center justify-center">
                {getPieData().length > 0 ? (
                  <>
                    <div className="h-64 w-full md:w-3/5">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={getPieData()}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={4}
                            dataKey="value"
                          >
                            {getPieData().map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#f8fafc' }}
                            itemStyle={{ color: '#38bdf8' }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    {/* legend listing */}
                    <div className="w-full md:w-2/5 flex flex-col space-y-2 text-xs pl-0 md:pl-4">
                      {getPieData().map((item, idx) => (
                        <div key={item.name} className="flex items-center justify-between py-0.5 border-b border-slate-50">
                          <div className="flex items-center space-x-2">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                            <span className="text-slate-600 font-semibold">{item.name}</span>
                          </div>
                          <span className="font-bold text-slate-800 font-mono">{item.value} logs</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-350 text-xs italic">
                    No active student tracking applications logged inside memory
                  </div>
                )}
              </div>
            </div>

          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
