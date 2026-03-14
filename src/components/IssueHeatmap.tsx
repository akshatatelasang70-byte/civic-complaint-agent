import React from 'react';
import { Map as MapIcon, Filter, Info } from 'lucide-react';
import { Complaint, ComplaintStatus } from '../types';

interface HeatmapProps {
  complaints: Complaint[];
}

export default function IssueHeatmap({ complaints }: HeatmapProps) {
  const activeIssues = complaints.filter(c => c.status !== ComplaintStatus.RESOLVED);
  const resolvedIssues = complaints.filter(c => c.status === ComplaintStatus.RESOLVED);
  
  // Calculate avg response time (mocked for now but based on data count)
  const avgResponseTime = complaints.length > 0 ? "14m" : "0m";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white border border-zinc-200 rounded-xl text-xs font-bold text-zinc-600">
            <Filter size={14} />
            Filter: All Issues
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white border border-zinc-200 rounded-xl text-xs font-bold text-zinc-600">
            Time: Last 30 Days
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-400">
          <Info size={14} />
          Data updated just now
        </div>
      </div>

      <div className="relative aspect-video bg-zinc-100 rounded-[2.5rem] border border-zinc-200 overflow-hidden shadow-inner">
        {/* Mock Map Background */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-1 h-32 bg-zinc-400 rotate-45" />
          <div className="absolute top-1/2 left-1/2 w-1 h-64 bg-zinc-400 -rotate-12" />
          <div className="absolute bottom-1/4 right-1/4 w-1 h-48 bg-zinc-400 rotate-90" />
        </div>

        {/* Heatmap Blobs - Dynamic based on complaints */}
        {activeIssues.slice(0, 5).map((c, i) => (
          <div 
            key={`blob-${c.id}`}
            className={`absolute w-32 h-32 rounded-full blur-3xl animate-pulse ${
              c.priority === 'high' ? 'bg-red-500/30' : 'bg-amber-500/20'
            }`}
            style={{ 
              top: `${20 + (i * 15) % 60}%`, 
              left: `${20 + (i * 25) % 60}%`,
              animationDelay: `${i * 0.5}s` 
            }} 
          />
        ))}

        {/* Map Pins - Real data */}
        {activeIssues.map((c, i) => (
          <div 
            key={`pin-${c.id}`}
            className="absolute group cursor-pointer"
            style={{ 
              top: `${25 + (i * 12) % 50}%`, 
              left: `${35 + (i * 18) % 50}%` 
            }}
          >
            <div className={`w-4 h-4 rounded-full border-2 border-white shadow-lg animate-bounce ${
              c.priority === 'high' ? 'bg-red-600' : 'bg-amber-600'
            }`} style={{ animationDelay: `${i * 0.2}s` }} />
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-zinc-900 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-30">
              {c.category} ({c.priority})
            </div>
          </div>
        ))}

        {/* Map Controls */}
        <div className="absolute bottom-6 right-6 flex flex-col gap-2">
          <button className="w-10 h-10 bg-white border border-zinc-200 rounded-xl flex items-center justify-center text-zinc-600 shadow-sm hover:bg-zinc-50">
            +
          </button>
          <button className="w-10 h-10 bg-white border border-zinc-200 rounded-xl flex items-center justify-center text-zinc-600 shadow-sm hover:bg-zinc-50">
            -
          </button>
        </div>

        <div className="absolute top-6 right-6 bg-white/80 backdrop-blur-md border border-zinc-200 rounded-2xl p-4 shadow-sm">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-3">Legend</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full" />
              <span className="text-[10px] font-medium text-zinc-700">High Severity</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-amber-500 rounded-full" />
              <span className="text-[10px] font-medium text-zinc-700">Medium Severity</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-emerald-500 rounded-full" />
              <span className="text-[10px] font-medium text-zinc-700">Resolved Area</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white border border-zinc-200 rounded-3xl">
          <div className="text-2xl font-bold text-zinc-900 mb-1">{activeIssues.length}</div>
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Active Hotspots</div>
        </div>
        <div className="p-6 bg-white border border-zinc-200 rounded-3xl">
          <div className="text-2xl font-bold text-emerald-600 mb-1">{resolvedIssues.length}</div>
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Resolved This Week</div>
        </div>
        <div className="p-6 bg-white border border-zinc-200 rounded-3xl">
          <div className="text-2xl font-bold text-amber-600 mb-1">{avgResponseTime}</div>
          <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Avg. Response Time</div>
        </div>
      </div>
    </div>
  );
}
