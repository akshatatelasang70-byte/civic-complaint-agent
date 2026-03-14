import React from 'react';
import { Truck, Trash2, Droplets, Zap, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

const EXAMPLES = [
  {
    title: "Roads & Infrastructure",
    description: "Potholes, broken pavements, or road blockages.",
    icon: <Truck size={20} />,
    color: "bg-blue-50 text-blue-600",
    image: "https://picsum.photos/seed/pothole/400/300"
  },
  {
    title: "Sanitation & Waste",
    description: "Garbage piles, overflowing bins, or sewage issues.",
    icon: <Trash2 size={20} />,
    color: "bg-emerald-50 text-emerald-600",
    image: "https://picsum.photos/seed/garbage/400/300"
  },
  {
    title: "Water Supply",
    description: "Pipe leaks, no water supply, or water quality issues.",
    icon: <Droplets size={20} />,
    color: "bg-cyan-50 text-cyan-600",
    image: "https://picsum.photos/seed/waterleak/400/300"
  },
  {
    title: "Electricity & Lighting",
    description: "Broken streetlights, power outages, or hanging wires.",
    icon: <Zap size={20} />,
    color: "bg-amber-50 text-amber-600",
    image: "https://picsum.photos/seed/streetlight/400/300"
  }
];

export default function VisualGuide() {
  return (
    <div className="mt-24 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4">
          <Zap size={12} />
          Agentic Intelligence
        </div>
        <h3 className="text-3xl font-bold text-zinc-900 mb-4 tracking-tight">How the Agent Sees Your City</h3>
        <p className="text-zinc-500 leading-relaxed">Our multi-modal agent is trained to recognize urban decay and infrastructure failure across four primary domains, ensuring zero-latency routing.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {EXAMPLES.map((example, index) => (
          <motion.div
            key={example.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1, duration: 0.6 }}
            className="group relative"
          >
            <div className="relative h-48 rounded-[2rem] overflow-hidden mb-6 shadow-2xl shadow-zinc-200 group-hover:shadow-emerald-100 transition-all duration-500">
              <img 
                src={example.image} 
                alt={example.title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
              <div className={`absolute bottom-4 left-4 w-10 h-10 ${example.color} rounded-xl flex items-center justify-center backdrop-blur-md shadow-lg`}>
                {example.icon}
              </div>
            </div>
            <h4 className="font-bold text-zinc-900 mb-2 text-lg tracking-tight">{example.title}</h4>
            <p className="text-sm text-zinc-500 leading-relaxed">{example.description}</p>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="p-10 hardware-card rounded-[2.5rem] text-white flex flex-col lg:flex-row items-center gap-10 relative overflow-hidden shadow-2xl shadow-zinc-900/40"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -ml-32 -mb-32" />
        
        <div className="w-16 h-16 bg-emerald-600 text-white rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/20 relative z-10">
          <AlertCircle size={32} />
        </div>
        
        <div className="flex-1 text-center lg:text-left relative z-10">
          <h4 className="text-xl font-bold mb-2 tracking-tight">Autonomous Priority Triage</h4>
          <p className="text-zinc-400 leading-relaxed max-w-2xl text-sm">The agent doesn't just route; it reasons. By analyzing visual severity and citizen sentiment, it automatically escalates high-risk issues like dangerous electrical wires or major road blockages to emergency status within milliseconds.</p>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          <div className="flex -space-x-3">
            {[1,2,3,4].map(i => (
              <div key={`user-avatar-${i}`} className="w-10 h-10 rounded-full border-2 border-zinc-900 bg-zinc-800 flex items-center justify-center text-[10px] font-bold ring-2 ring-emerald-500/20">
                <Zap size={12} className="text-emerald-500" />
              </div>
            ))}
          </div>
          <div className="text-right">
            <div className="text-xs font-bold text-emerald-400 font-mono">99.2%</div>
            <div className="mono-label text-[8px]">Accuracy</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
