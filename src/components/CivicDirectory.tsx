import React from 'react';
import { Phone, Mail, Shield, Droplets, Zap, Trash2, Construction, AlertCircle } from 'lucide-react';

const DEPARTMENTS = [
  {
    name: "Sanitation Department",
    service: "Garbage Collection",
    phone: "1800-123-4455",
    email: "sanitation@city.gov",
    icon: <Trash2 size={20} />,
    color: "bg-emerald-50 text-emerald-600"
  },
  {
    name: "Public Works Department",
    service: "Roads & Infrastructure",
    phone: "1800-123-6677",
    email: "pwd@city.gov",
    icon: <Construction size={20} />,
    color: "bg-blue-50 text-blue-600"
  },
  {
    name: "Water Supply Department",
    service: "Water & Sewerage",
    phone: "1800-123-8899",
    email: "water@city.gov",
    icon: <Droplets size={20} />,
    color: "bg-cyan-50 text-cyan-600"
  },
  {
    name: "Electricity Maintenance",
    service: "Streetlights & Power",
    phone: "1800-123-1122",
    email: "power@city.gov",
    icon: <Zap size={20} />,
    color: "bg-amber-50 text-amber-600"
  },
  {
    name: "Emergency Civic Control",
    service: "Disaster & Emergency",
    phone: "101 / 108",
    email: "emergency@city.gov",
    icon: <AlertCircle size={20} />,
    color: "bg-red-50 text-red-600"
  }
];

export default function CivicDirectory() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DEPARTMENTS.map((dept) => (
          <div key={dept.name} className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 ${dept.color} rounded-2xl flex items-center justify-center mb-4`}>
              {dept.icon}
            </div>
            <h3 className="text-lg font-bold text-zinc-900 mb-1">{dept.name}</h3>
            <p className="text-sm text-zinc-500 mb-6">{dept.service}</p>
            
            <div className="space-y-3">
              <a href={`tel:${dept.phone}`} className="flex items-center gap-3 text-sm font-medium text-zinc-700 hover:text-emerald-600 transition-colors">
                <div className="w-8 h-8 bg-zinc-50 rounded-lg flex items-center justify-center text-zinc-400">
                  <Phone size={16} />
                </div>
                {dept.phone}
              </a>
              <a href={`mailto:${dept.email}`} className="flex items-center gap-3 text-sm font-medium text-zinc-700 hover:text-emerald-600 transition-colors">
                <div className="w-8 h-8 bg-zinc-50 rounded-lg flex items-center justify-center text-zinc-400">
                  <Mail size={16} />
                </div>
                {dept.email}
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="p-8 bg-zinc-900 rounded-[2.5rem] text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h3 className="text-2xl font-bold mb-2">Need Immediate Assistance?</h3>
            <p className="text-zinc-400 max-w-md">Our 24/7 AI-powered helpline is always active. You can also reach the central control room for any urgent civic matters.</p>
          </div>
          <button className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-3">
            <Phone size={20} />
            Call Central Helpline
          </button>
        </div>
      </div>
    </div>
  );
}
