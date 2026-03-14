import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Complaint, Department } from '../types';
import { Shield, Truck, Droplets, Trash2, MapPin, AlertTriangle, Mic, RefreshCw, Zap, Users, Globe, ChevronRight, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  complaints: Complaint[];
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#6366f1'];

export default function DepartmentDashboard({ complaints }: DashboardProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };
  
  const deptStats = Object.values(Department).map(dept => ({
    name: dept,
    count: complaints.filter(c => c.department === dept).length
  })).filter(d => d.count > 0);

  const priorityStats = [
    { name: 'Low', count: complaints.filter(c => c.priority === 'low').length, color: '#10b981' },
    { name: 'Medium', count: complaints.filter(c => c.priority === 'medium').length, color: '#f59e0b' },
    { name: 'High', count: complaints.filter(c => c.priority === 'high').length, color: '#ef4444' },
  ].filter(p => p.count > 0);

  const getDeptIcon = (dept: Department) => {
    switch (dept) {
      case Department.ROADS: return <Truck size={18} />;
      case Department.SANITATION: return <Trash2 size={18} />;
      case Department.WATER: return <Droplets size={18} />;
      case Department.ELECTRICITY: return <Zap size={18} />;
      case Department.DRAINAGE: return <AlertTriangle size={18} />;
      case Department.EMERGENCY: return <Shield size={18} />;
      default: return <MapPin size={18} />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { 
            label: 'Response Efficiency', 
            value: '1.4h', 
            sub: 'Optimized by 42%', 
            icon: <Zap size={20} />, 
            color: 'emerald',
            trend: '+12%'
          },
          { 
            label: 'Citizen Trust Index', 
            value: '94.2', 
            sub: 'Growth +18.4%', 
            icon: <Users size={20} />, 
            color: 'blue',
            trend: '+5.2%'
          },
          { 
            label: 'Municipal ROI', 
            value: '$12.4k', 
            sub: 'Savings Est. Monthly', 
            icon: <Globe size={20} />, 
            color: 'purple',
            trend: '+22%'
          }
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="neo-brutalist-card p-8 rounded-[2rem] relative overflow-hidden group"
          >
            <div className={`absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity`}>
              {stat.icon}
            </div>
            <div className="flex items-center justify-between mb-6">
              <div className={`w-12 h-12 bg-${stat.color}-50 text-${stat.color}-600 rounded-2xl flex items-center justify-center border border-${stat.color}-100 shadow-sm`}>
                {stat.icon}
              </div>
              <div className={`text-[10px] font-bold text-${stat.color}-600 bg-${stat.color}-50 px-2 py-1 rounded-full uppercase tracking-widest`}>
                {stat.trend}
              </div>
            </div>
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mb-2">{stat.label}</h3>
            <div className="flex items-baseline gap-2 mb-2">
              <div className="text-4xl font-bold text-zinc-900 tracking-tighter">{stat.value}</div>
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 bg-${stat.color}-500 rounded-full animate-pulse`} />
              <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{stat.sub}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel p-8 rounded-[2.5rem] shadow-2xl shadow-zinc-200/50">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-zinc-900 tracking-tight">Departmental Workload</h3>
              <p className="text-xs text-zinc-500">Real-time distribution of reported issues.</p>
            </div>
            <div className="w-10 h-10 bg-zinc-50 text-zinc-400 rounded-xl flex items-center justify-center border border-zinc-100">
              <BarChart3 size={20} />
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 600, fill: '#94a3b8' }}
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={40}>
                  {deptStats.map((entry) => (
                    <Cell key={`dept-cell-${entry.name}`} fill={COLORS[deptStats.indexOf(entry) % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-8 rounded-[2.5rem] shadow-2xl shadow-zinc-200/50">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-zinc-900 tracking-tight">Priority Distribution</h3>
              <p className="text-xs text-zinc-500">AI-calculated urgency levels.</p>
            </div>
            <div className="w-10 h-10 bg-zinc-50 text-zinc-400 rounded-xl flex items-center justify-center border border-zinc-100">
              <PieChartIcon size={20} />
            </div>
          </div>
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityStats}
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="count"
                  stroke="none"
                >
                  {priorityStats.map((entry) => (
                    <Cell key={`priority-cell-${entry.name}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-4 pr-8">
              {priorityStats.map((p) => (
                <div key={`priority-legend-${p.name}`} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color }} />
                  <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{p.name}</div>
                  <div className="text-xs font-bold text-zinc-900 ml-auto">{p.count}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Feed */}
      <div className="glass-panel rounded-[2.5rem] overflow-hidden shadow-2xl shadow-zinc-200/50">
        <div className="p-8 border-b border-zinc-100 bg-zinc-50/30 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-emerald-600/20">
              <RefreshCw size={20} className={isRefreshing ? 'animate-spin' : ''} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-zinc-900 tracking-tight">Live Dispatch Feed</h3>
              <p className="text-xs text-zinc-500">Real-time AI routing logs.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-[0.2em]">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            Authority View
          </div>
        </div>
        <div className="divide-y divide-zinc-100">
          {complaints.length === 0 ? (
            <div className="p-20 text-center">
              <div className="w-16 h-16 bg-zinc-50 text-zinc-300 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-zinc-200">
                <Globe size={32} />
              </div>
              <p className="text-zinc-400 font-medium">Monitoring city infrastructure...</p>
              <p className="text-[10px] text-zinc-300 uppercase tracking-widest mt-2">Waiting for citizen reports</p>
            </div>
          ) : (
            complaints.map((complaint) => (
              <motion.div 
                key={complaint.id} 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-6 hover:bg-zinc-50/50 transition-all flex gap-6 group"
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm transition-transform group-hover:scale-110 ${
                  complaint.priority === 'high' ? 'bg-red-50 text-red-600 border border-red-100' : 
                  complaint.priority === 'medium' ? 'bg-amber-50 text-amber-600 border border-amber-100' : 
                  'bg-emerald-50 text-emerald-600 border border-emerald-100'
                }`}>
                  {getDeptIcon(complaint.department)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <h4 className="font-bold text-zinc-900 tracking-tight">{complaint.category}</h4>
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest border ${
                        complaint.priority === 'high' ? 'bg-red-50 text-red-700 border-red-100' : 
                        complaint.priority === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                        'bg-emerald-50 text-emerald-700 border-emerald-100'
                      }`}>
                        {complaint.priority}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      {complaint.location && (
                        <a 
                          href={`https://www.google.com/maps?q=${complaint.location.lat},${complaint.location.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-[10px] text-blue-600 font-bold hover:underline bg-blue-50 px-2 py-1 rounded-lg"
                        >
                          <MapPin size={12} />
                          GPS Tagged
                        </a>
                      )}
                      <span className="text-[10px] text-zinc-400 font-mono font-bold">
                        {new Date(complaint.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-zinc-500 line-clamp-1 mb-3 leading-relaxed">{complaint.summary}</p>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-2 py-1 bg-zinc-100 rounded-lg border border-zinc-200">
                      <div className="w-1.5 h-1.5 bg-zinc-400 rounded-full" />
                      <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">{complaint.department}</span>
                    </div>
                    {complaint.type === 'voice' && (
                      <div className="flex items-center gap-2 px-2 py-1 bg-purple-50 rounded-lg border border-purple-100">
                        <Mic size={10} className="text-purple-600" />
                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-widest">Voice AI</span>
                      </div>
                    )}
                    <div className="ml-auto flex items-center gap-1 text-[10px] font-bold text-emerald-600 uppercase tracking-widest">
                      <Zap size={10} />
                      AI Routed
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
