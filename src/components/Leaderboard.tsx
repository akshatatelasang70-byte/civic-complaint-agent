import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Medal, Star, TrendingUp, Award, Users, Zap, ArrowUpRight, Clock } from 'lucide-react';
import { Contributor } from '../types';

interface LeaderboardProps {
  contributors: Contributor[];
  currentUser?: Contributor;
}

export default function Leaderboard({ contributors, currentUser }: LeaderboardProps) {
  const topThree = contributors.slice(0, 3);
  const others = contributors.slice(3);

  return (
    <div className="space-y-10 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-[0.2em]">Live Community Rankings</span>
          </div>
          <h2 className="text-4xl font-black text-zinc-900 tracking-tighter">City Guardians</h2>
          <p className="text-zinc-500 text-sm max-w-md mt-2">Recognizing citizens who go above and beyond to improve our urban infrastructure.</p>
        </div>
        
        <div className="flex items-center gap-2 p-1 bg-zinc-100 rounded-2xl border border-zinc-200">
          {['All Time', 'This Month', 'This Week'].map((period) => (
            <button 
              key={period}
              className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                period === 'All Time' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="flex flex-col md:flex-row items-end justify-center gap-4 pt-16 pb-8 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-50/50 to-transparent -z-10 rounded-[3rem]" />
        
        {/* 2nd Place */}
        {topThree[1] && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col items-center order-2 md:order-1 group"
          >
            <div className="relative mb-6">
              <div className="w-24 h-24 rounded-full border-4 border-zinc-200 overflow-hidden shadow-xl transition-transform group-hover:scale-105">
                <img src={topThree[1].avatar} alt={topThree[1].name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-zinc-400 text-white rounded-full flex items-center justify-center font-bold border-4 border-white shadow-lg">
                2
              </div>
            </div>
            <div className="text-center mb-6">
              <div className="font-bold text-zinc-900">{topThree[1].name}</div>
              <div className="flex items-center justify-center gap-1 text-emerald-600">
                <TrendingUp size={12} />
                <span className="text-[10px] font-black uppercase tracking-widest">{topThree[1].points} pts</span>
              </div>
            </div>
            <div className="w-36 h-28 bg-white border border-zinc-200 rounded-t-3xl flex flex-col items-center justify-center shadow-sm relative overflow-hidden">
               <div className="absolute inset-0 bg-zinc-50/50" />
               <Medal className="text-zinc-400 mb-1 relative z-10" size={28} />
               <span className="text-[10px] font-bold text-zinc-500 uppercase relative z-10">Silver Tier</span>
            </div>
          </motion.div>
        )}

        {/* 1st Place */}
        {topThree[0] && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center order-1 md:order-2 z-10 group"
          >
            <div className="relative mb-8 scale-110">
              <div className="absolute -inset-4 bg-amber-400/20 rounded-full blur-2xl animate-pulse" />
              <div className="w-32 h-32 rounded-full border-4 border-amber-400 overflow-hidden shadow-2xl shadow-amber-400/30 relative z-10 transition-transform group-hover:scale-105">
                <img src={topThree[0].avatar} alt={topThree[0].name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-20">
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  <Trophy className="text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]" size={48} />
                </motion.div>
              </div>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-amber-400 text-white rounded-full flex items-center justify-center font-black border-4 border-white text-xl shadow-lg z-20">
                1
              </div>
            </div>
            <div className="text-center mb-8 relative z-10">
              <div className="font-black text-zinc-900 text-2xl tracking-tighter">{topThree[0].name}</div>
              <div className="flex items-center justify-center gap-1.5 text-amber-600">
                <Star size={14} fill="currentColor" />
                <span className="text-xs font-black uppercase tracking-[0.2em]">{topThree[0].points} points</span>
              </div>
            </div>
            <div className="w-48 h-40 bg-zinc-900 rounded-t-[2.5rem] flex flex-col items-center justify-center shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                 <Trophy size={100} className="text-amber-400" />
               </div>
               <Trophy className="text-amber-400 mb-2 relative z-10" size={40} />
               <span className="text-xs font-bold text-amber-400 uppercase tracking-[0.3em] relative z-10">Grand Champion</span>
               <div className="mt-2 px-3 py-1 bg-amber-400/10 rounded-full border border-amber-400/20 relative z-10">
                 <span className="text-[8px] font-bold text-amber-400 uppercase tracking-widest">Master Guardian</span>
               </div>
            </div>
          </motion.div>
        )}

        {/* 3rd Place */}
        {topThree[2] && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center order-3 group"
          >
            <div className="relative mb-6">
              <div className="w-24 h-24 rounded-full border-4 border-orange-200 overflow-hidden shadow-xl transition-transform group-hover:scale-105">
                <img src={topThree[2].avatar} alt={topThree[2].name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-orange-400 text-white rounded-full flex items-center justify-center font-bold border-4 border-white shadow-lg">
                3
              </div>
            </div>
            <div className="text-center mb-6">
              <div className="font-bold text-zinc-900">{topThree[2].name}</div>
              <div className="flex items-center justify-center gap-1 text-orange-600">
                <TrendingUp size={12} />
                <span className="text-[10px] font-black uppercase tracking-widest">{topThree[2].points} pts</span>
              </div>
            </div>
            <div className="w-36 h-24 bg-white border border-zinc-200 rounded-t-3xl flex flex-col items-center justify-center shadow-sm relative overflow-hidden">
               <div className="absolute inset-0 bg-orange-50/30" />
               <Medal className="text-orange-400 mb-1 relative z-10" size={28} />
               <span className="text-[10px] font-bold text-orange-500 uppercase relative z-10">Bronze Tier</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-3xl flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <div className="text-2xl font-black text-zinc-900 tracking-tight">1,284</div>
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Active Guardians</div>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-3xl flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
            <Zap size={24} />
          </div>
          <div>
            <div className="text-2xl font-black text-zinc-900 tracking-tight">42,900</div>
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Total Points Awarded</div>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-3xl flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center">
            <Clock size={24} />
          </div>
          <div>
            <div className="text-2xl font-black text-zinc-900 tracking-tight">12h</div>
            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Season Ends In</div>
          </div>
        </div>
      </div>

      {/* Others List */}
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center px-8 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] border-b border-zinc-100">
          <div className="w-16">Rank</div>
          <div className="flex-1">Contributor</div>
          <div className="w-32 text-center">Achievements</div>
          <div className="w-32 text-right">Civic Points</div>
        </div>
        
        <div className="divide-y divide-zinc-50">
          {others.map((contributor, i) => (
            <motion.div 
              key={contributor.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + (i * 0.05) }}
              className="flex items-center px-8 py-6 hover:bg-zinc-50/50 transition-all group"
            >
              <div className="w-16">
                <span className="text-sm font-black text-zinc-300 group-hover:text-emerald-500 transition-colors">
                  {contributor.rank < 10 ? `0${contributor.rank}` : contributor.rank}
                </span>
              </div>
              <div className="flex-1 flex items-center gap-4">
                <div className="relative">
                  <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-white shadow-sm group-hover:shadow-md transition-all">
                    <img src={contributor.avatar} alt={contributor.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" />
                </div>
                <div>
                  <div className="font-bold text-zinc-900 group-hover:text-emerald-700 transition-colors">{contributor.name}</div>
                  <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Verified Contributor</div>
                </div>
              </div>
              <div className="w-32 flex justify-center gap-1.5">
                {contributor.badges.slice(0, 3).map((badge, bi) => (
                  <div 
                    key={`${badge.id}-${bi}`} 
                    className="w-8 h-8 bg-white border border-zinc-100 rounded-xl flex items-center justify-center text-sm shadow-sm hover:scale-110 transition-transform cursor-help" 
                    title={badge.name}
                  >
                    {badge.icon}
                  </div>
                ))}
                {contributor.badges.length > 3 && (
                  <div className="w-8 h-8 bg-zinc-100 rounded-xl flex items-center justify-center text-[10px] font-black text-zinc-500">
                    +{contributor.badges.length - 3}
                  </div>
                )}
              </div>
              <div className="w-32 text-right">
                <div className="flex flex-col items-end">
                  <span className="text-lg font-black text-zinc-900 tracking-tighter">{contributor.points.toLocaleString()}</span>
                  <div className="flex items-center gap-1 text-[8px] font-bold text-emerald-500 uppercase tracking-widest">
                    <ArrowUpRight size={8} />
                    Trending
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {/* Your Rank */}
        {currentUser && (
          <div className="mt-8 p-6 bg-zinc-900 rounded-[2rem] text-white flex items-center justify-between shadow-2xl shadow-zinc-900/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Zap size={120} />
            </div>
            <div className="flex items-center gap-6 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-2xl font-black text-emerald-400">
                #{currentUser.rank}
              </div>
              <div>
                <div className="text-xs font-bold text-emerald-500 uppercase tracking-[0.2em] mb-1">Your Current Position</div>
                <h4 className="text-xl font-bold tracking-tight">{currentUser.name}</h4>
                <p className="text-zinc-400 text-xs">Top 5% of Guardians this month</p>
              </div>
            </div>
            <div className="text-right relative z-10">
              <div className="text-3xl font-black tracking-tighter">{currentUser.points.toLocaleString()}</div>
              <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Civic Points</div>
              <button className="mt-2 text-[10px] font-bold text-emerald-400 uppercase tracking-widest hover:underline flex items-center gap-1 ml-auto">
                View Progress <ArrowUpRight size={10} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

