import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Star, Award, TrendingUp, History, Gift, Zap, Shield, Eye, MapPin } from 'lucide-react';
import { UserStats, Badge, RedeemableItem } from '../types';

interface RewardsDashboardProps {
  stats: UserStats;
  redeemableItems: RedeemableItem[];
  onRedeem: (item: RedeemableItem) => void;
}

export default function RewardsDashboard({ stats, redeemableItems, onRedeem }: RewardsDashboardProps) {
  return (
    <div className="space-y-8">
      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-3xl border-emerald-100 bg-emerald-50/30"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-emerald-600/20">
              <Zap size={20} />
            </div>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Civic Credits</span>
          </div>
          <div className="text-4xl font-black text-zinc-900 mb-1">{stats.credits}</div>
          <p className="text-xs text-emerald-600 font-medium">Available for redemption</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-6 rounded-3xl border-blue-100 bg-blue-50/30"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
              <TrendingUp size={20} />
            </div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">Impact Score</span>
          </div>
          <div className="text-4xl font-black text-zinc-900 mb-1">{stats.impactScore}</div>
          <p className="text-xs text-blue-600 font-medium">Community contribution</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel p-6 rounded-3xl border-amber-100 bg-amber-50/30"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-amber-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-amber-600/20">
              <Award size={20} />
            </div>
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">Badges</span>
          </div>
          <div className="text-4xl font-black text-zinc-900 mb-1">{stats.badges.length}</div>
          <p className="text-xs text-amber-600 font-medium">Achievements earned</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-panel p-6 rounded-3xl border-purple-100 bg-purple-50/30"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-purple-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-purple-600/20">
              <Shield size={20} />
            </div>
            <span className="text-xs font-bold text-purple-600 uppercase tracking-widest">Verified</span>
          </div>
          <div className="text-4xl font-black text-zinc-900 mb-1">{stats.verifiedReports}</div>
          <p className="text-xs text-purple-600 font-medium">Reports approved</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Badges Section */}
        <div className="lg:col-span-1 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-zinc-900">Your Badges</h3>
            <button className="text-xs font-bold text-emerald-600 hover:underline">View All</button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {stats.badges.map((badge, i) => (
              <motion.div 
                key={`${badge.id}-${i}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + (i * 0.1) }}
                className="p-4 bg-white border border-zinc-100 rounded-2xl flex flex-col items-center text-center group hover:border-emerald-200 transition-all"
              >
                <div className="w-12 h-12 bg-zinc-50 rounded-full flex items-center justify-center mb-3 group-hover:bg-emerald-50 transition-colors">
                   <span className="text-2xl">{badge.icon}</span>
                </div>
                <h4 className="text-xs font-bold text-zinc-900 mb-1">{badge.name}</h4>
                <p className="text-[10px] text-zinc-400 leading-tight">{badge.description}</p>
              </motion.div>
            ))}
            {stats.badges.length === 0 && (
              <div className="col-span-2 py-8 text-center bg-zinc-50 rounded-2xl border border-dashed border-zinc-200">
                <p className="text-xs text-zinc-400 font-medium">Submit reports to earn badges!</p>
              </div>
            )}
          </div>
        </div>

        {/* Redemption Store */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-zinc-900">Redeem Benefits</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-400">Sort by:</span>
              <select className="text-xs font-bold text-zinc-900 bg-transparent border-none focus:ring-0 cursor-pointer">
                <option>Popular</option>
                <option>Cost: Low to High</option>
                <option>Cost: High to Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {redeemableItems.map((item, i) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + (i * 0.1) }}
                className="p-5 bg-white border border-zinc-100 rounded-3xl hover:border-emerald-200 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center text-zinc-600 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
                    <span className="text-2xl">{item.icon}</span>
                  </div>
                  <div className="flex items-center gap-1 px-3 py-1 bg-zinc-50 rounded-full text-[10px] font-bold text-zinc-600">
                    <Zap size={10} className="text-emerald-500" />
                    {item.cost} Credits
                  </div>
                </div>
                <h4 className="font-bold text-zinc-900 mb-1">{item.title}</h4>
                <p className="text-xs text-zinc-500 mb-4 leading-relaxed">{item.description}</p>
                <button 
                  onClick={() => onRedeem(item)}
                  disabled={stats.credits < item.cost}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all active:scale-95 ${
                    stats.credits >= item.cost 
                      ? 'bg-zinc-900 text-white hover:bg-zinc-800' 
                      : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                  }`}
                >
                  {stats.credits >= item.cost ? 'Redeem Now' : 'Insufficient Credits'}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
