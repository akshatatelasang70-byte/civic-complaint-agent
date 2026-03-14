import React from 'react';
import { motion } from 'motion/react';
import { Zap, CheckCircle2, TrendingUp, Users, MapPin } from 'lucide-react';
import { Complaint, ComplaintStatus } from '../types';

interface CityImpactFeedProps {
  complaints: Complaint[];
}

export default function CityImpactFeed({ complaints }: CityImpactFeedProps) {
  const resolvedComplaints = complaints.filter(c => c.status === ComplaintStatus.RESOLVED);
  
  const totalImpact = resolvedComplaints.length * 150; // Arbitrary impact score
  const citizensHelped = resolvedComplaints.length * 25; // Estimate

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="hardware-card p-6 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <TrendingUp size={60} />
          </div>
          <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Total City Impact</div>
          <div className="text-4xl font-bold text-zinc-900 mb-1">{totalImpact.toLocaleString()}</div>
          <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-1">
            <TrendingUp size={12} />
            +12% from last month
          </div>
        </div>

        <div className="hardware-card p-6 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Users size={60} />
          </div>
          <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Citizens Helped</div>
          <div className="text-4xl font-bold text-zinc-900 mb-1">{citizensHelped.toLocaleString()}</div>
          <div className="text-[10px] font-bold text-blue-600 uppercase tracking-widest flex items-center gap-1">
            <CheckCircle2 size={12} />
            Verified Resolutions
          </div>
        </div>

        <div className="hardware-card p-6 rounded-3xl relative overflow-hidden bg-zinc-900 text-white">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Zap size={60} className="text-emerald-500" />
          </div>
          <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">AI Efficiency</div>
          <div className="text-4xl font-bold text-white mb-1">4.2x</div>
          <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
            <Zap size={12} />
            Faster Routing
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
          <Zap size={20} className="text-emerald-500" />
          Recent Resolutions
        </h3>
        
        {resolvedComplaints.length === 0 ? (
          <div className="p-12 text-center bg-white border border-dashed border-zinc-200 rounded-3xl">
            <p className="text-zinc-400">No issues have been resolved yet. Be the first to report!</p>
          </div>
        ) : (
          resolvedComplaints.slice(0, 5).map((complaint, index) => (
            <motion.div
              key={complaint.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-panel p-6 rounded-3xl flex gap-6 items-center border-l-4 border-l-emerald-500"
            >
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 flex-shrink-0">
                <CheckCircle2 size={32} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Resolved</span>
                  <span className="text-zinc-300">•</span>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{new Date(complaint.timestamp).toLocaleDateString()}</span>
                </div>
                <h4 className="font-bold text-zinc-900 mb-1">{complaint.problemDetected || complaint.category}</h4>
                <p className="text-sm text-zinc-500 line-clamp-1">{complaint.solution}</p>
              </div>
              <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-zinc-50 rounded-2xl border border-zinc-100">
                <MapPin size={14} className="text-zinc-400" />
                <span className="text-xs font-medium text-zinc-600">{complaint.department.split(' ')[0]}</span>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
