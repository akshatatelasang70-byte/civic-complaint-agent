import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  MessageSquarePlus, 
  History, 
  Settings, 
  Bell, 
  Search,
  ChevronRight,
  Zap,
  Globe,
  Users,
  MapPin,
  RefreshCw,
  Trophy,
  Award,
  Star,
  Gift,
  ThumbsUp,
  LogOut,
  LogIn
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  increment,
  limit
} from 'firebase/firestore';
import { auth, db, signInWithGoogle, logout, handleFirestoreError, OperationType } from './firebase';
import ComplaintForm from './components/ComplaintForm';
import DepartmentDashboard from './components/DepartmentDashboard';
import VisualGuide from './components/VisualGuide';
import CivicDirectory from './components/CivicDirectory';
import IssueHeatmap from './components/IssueHeatmap';
import RewardsDashboard from './components/RewardsDashboard';
import Leaderboard from './components/Leaderboard';
import SystemSettings from './components/SystemSettings';
import CityImpactFeed from './components/CityImpactFeed';
import { Complaint, Contributor, ComplaintStatus, UserStats, RedeemableItem, Badge } from './types';

const REDEEMABLE_ITEMS: RedeemableItem[] = [
  { id: 'p1', title: 'Public Parking (1 Hour)', description: 'Valid at all municipal parking zones.', cost: 50, icon: '🚗', category: 'parking' },
  { id: 't1', title: 'Bus Pass (1 Day)', description: 'Unlimited travel on all city buses for 24 hours.', cost: 100, icon: '🚌', category: 'transport' },
  { id: 'm1', title: 'Municipal Service Discount', description: '5% discount on your next municipal service fee.', cost: 500, icon: '🏛️', category: 'municipal' },
  { id: 'c1', title: 'Community Center Booking', description: '2-hour slot at any local community facility.', cost: 200, icon: '🏢', category: 'community' },
  { id: 'tx1', title: 'Property Tax Rebate', description: 'Flat $50 rebate on your annual property tax.', cost: 1000, icon: '💰', category: 'tax' },
  { id: 'e1', title: 'Public Event Access', description: 'One ticket to the upcoming City Cultural Festival.', cost: 150, icon: '🎟️', category: 'event' },
];

const BADGES: Badge[] = [
  { id: 'b1', name: 'City Guardian', icon: '🛡️', description: 'First verified report submitted.' },
  { id: 'b2', name: 'Neighborhood Watcher', icon: '👁️', description: '5 reports submitted in one month.' },
  { id: 'b3', name: 'Urban Hero', icon: '🦸', description: '10 verified high-priority reports.' },
];

const INITIAL_CONTRIBUTORS: Contributor[] = [
  { id: 'u1', name: 'Sarah Jenkins', points: 2450, avatar: 'https://picsum.photos/seed/sarah/100/100', rank: 1, badges: [BADGES[0], BADGES[1], BADGES[2]] },
  { id: 'u2', name: 'Michael Chen', points: 1820, avatar: 'https://picsum.photos/seed/michael/100/100', rank: 2, badges: [BADGES[0], BADGES[1]] },
  { id: 'u3', name: 'Priya Sharma', points: 1540, avatar: 'https://picsum.photos/seed/priya/100/100', rank: 3, badges: [BADGES[0], BADGES[2]] },
  { id: 'u4', name: 'David Miller', points: 980, avatar: 'https://picsum.photos/seed/david/100/100', rank: 4, badges: [BADGES[0]] },
  { id: 'u5', name: 'Elena Rodriguez', points: 720, avatar: 'https://picsum.photos/seed/elena/100/100', rank: 5, badges: [BADGES[1]] },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'report' | 'dashboard' | 'history' | 'directory' | 'heatmap' | 'rewards' | 'leaderboard' | 'settings' | 'impact'>('report');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [notifications, setNotifications] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hackathonMode, setHackathonMode] = useState(true);
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'success' | 'info' }[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  
  const [userStats, setUserStats] = useState<UserStats>({
    credits: 0,
    totalReports: 0,
    verifiedReports: 0,
    impactScore: 0,
    badges: [],
    redemptionHistory: []
  });

  const [contributors, setContributors] = useState<Contributor[]>([]);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      addToast("Signed in successfully!");
    } catch (error) {
      console.error("Sign in error:", error);
      addToast("Sign in failed. Check your connection.", "info");
    }
  };

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        // Check if user exists in Firestore, if not create
        const userDocRef = doc(db, 'users', user.uid);
        const profileDocRef = doc(db, 'profiles', user.uid);
        try {
          const userDoc = await getDoc(userDocRef);
          if (!userDoc.exists()) {
            const newUser = {
              uid: user.uid,
              email: user.email || '',
              role: 'citizen',
              redemptionHistory: []
            };
            const newProfile = {
              uid: user.uid,
              name: user.displayName || 'Citizen User',
              avatar: user.photoURL || `https://picsum.photos/seed/${user.uid}/100/100`,
              points: 0,
              totalReports: 0,
              verifiedReports: 0,
              impactScore: 0,
              badges: []
            };
            await setDoc(userDocRef, newUser);
            await setDoc(profileDocRef, newProfile);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
        }
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Real-time Complaints Listener (Public)
  useEffect(() => {
    if (!isAuthReady) return;
    
    const q = query(collection(db, 'complaints'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const complaintsData = snapshot.docs.map(doc => doc.data() as Complaint);
      setComplaints(complaintsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'complaints');
    });
    
    return () => unsubscribe();
  }, [isAuthReady]);

  // Real-time User Stats Listener (Private + Public merge)
  useEffect(() => {
    if (!currentUser) {
      setUserStats({
        credits: 0,
        totalReports: 0,
        verifiedReports: 0,
        impactScore: 0,
        badges: [],
        redemptionHistory: []
      });
      return;
    }
    
    const unsubUser = onSnapshot(doc(db, 'users', currentUser.uid), (userDoc) => {
      const unsubProfile = onSnapshot(doc(db, 'profiles', currentUser.uid), (profileDoc) => {
        if (userDoc.exists() && profileDoc.exists()) {
          const userData = userDoc.data();
          const profileData = profileDoc.data();
          setUserStats({
            credits: profileData.points || 0,
            totalReports: profileData.totalReports || 0,
            verifiedReports: profileData.verifiedReports || 0,
            impactScore: profileData.impactScore || 0,
            badges: profileData.badges || [],
            redemptionHistory: userData.redemptionHistory || []
          });
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, `profiles/${currentUser.uid}`);
      });
      return () => unsubProfile();
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
    });
    
    return () => unsubUser();
  }, [currentUser]);

  // Real-time Leaderboard Listener (Public)
  useEffect(() => {
    if (!isAuthReady) return;
    
    const q = query(collection(db, 'profiles'), orderBy('points', 'desc'), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const users = snapshot.docs.map((doc, i) => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.name,
          points: data.points,
          avatar: data.avatar,
          rank: i + 1,
          badges: data.badges || []
        } as Contributor;
      });
      setContributors(users);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'profiles');
    });
    
    return () => unsubscribe();
  }, [isAuthReady]);

  const addToast = (message: string, type: 'success' | 'info' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setNotifications(0);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleComplaintSubmitted = async (complaint: Complaint) => {
    if (!currentUser) {
      addToast("Please sign in to submit a report", "info");
      return;
    }

    try {
      const complaintWithAuthor = {
        ...complaint,
        authorUid: currentUser.uid
      };
      
      await setDoc(doc(db, 'complaints', complaint.id), complaintWithAuthor);
      
      let earnedPoints = 20;
      if (complaint.priority === 'high') earnedPoints += 30;
      if (complaint.priority === 'medium') earnedPoints += 10;

      await updateDoc(doc(db, 'profiles', currentUser.uid), {
        points: increment(earnedPoints),
        totalReports: increment(1),
        verifiedReports: increment(1),
        impactScore: increment(earnedPoints / 2)
      });
      
      addToast(`Verified! You earned ${earnedPoints} Civic Credits.`);
      setTimeout(() => setActiveTab('dashboard'), 1500);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `complaints/${complaint.id}`);
    }
  };

  const handleSupportDuplicate = async (complaintId: string) => {
    if (!currentUser) {
      addToast("Please sign in to support an issue", "info");
      return;
    }

    try {
      await updateDoc(doc(db, 'complaints', complaintId), {
        supportCount: increment(1)
      });

      await updateDoc(doc(db, 'profiles', currentUser.uid), {
        points: increment(10),
        impactScore: increment(5)
      });
      
      addToast(`Supported! You earned 10 Civic Credits.`);
      setTimeout(() => setActiveTab('history'), 1000);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `complaints/${complaintId}`);
    }
  };

  const handleRedeem = async (item: RedeemableItem) => {
    if (!currentUser) return;
    
    if (userStats.credits >= item.cost) {
      try {
        await updateDoc(doc(db, 'profiles', currentUser.uid), {
          points: increment(-item.cost)
        });
        await updateDoc(doc(db, 'users', currentUser.uid), {
          redemptionHistory: [
            ...userStats.redemptionHistory,
            { itemId: item.id, timestamp: Date.now(), cost: item.cost }
          ]
        });
        addToast(`Redeemed: ${item.title}`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${currentUser.uid}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <nav className="w-full md:w-64 bg-white border-r border-zinc-200 flex flex-col p-4 gap-2 z-10">
        <div className="flex items-center gap-3 px-4 py-6 mb-4">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
            <Zap size={24} />
          </div>
          <div>
            <h1 className="font-bold text-zinc-900 leading-tight">CivicAgent</h1>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">Open Innovation</p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('report')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'report' 
              ? 'bg-emerald-50 text-emerald-700 font-semibold' 
              : 'text-zinc-500 hover:bg-zinc-50'
          }`}
        >
          <MessageSquarePlus size={20} />
          <span>Report Issue</span>
        </button>

        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'dashboard' 
              ? 'bg-emerald-50 text-emerald-700 font-semibold' 
              : 'text-zinc-500 hover:bg-zinc-50'
          }`}
        >
          <LayoutDashboard size={20} />
          <span>Municipal View</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'history' 
              ? 'bg-emerald-50 text-emerald-700 font-semibold' 
              : 'text-zinc-500 hover:bg-zinc-50'
          }`}
        >
          <History size={20} />
          <span>My Reports</span>
        </button>

        <button
          onClick={() => setActiveTab('directory')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'directory' 
              ? 'bg-emerald-50 text-emerald-700 font-semibold' 
              : 'text-zinc-500 hover:bg-zinc-50'
          }`}
        >
          <Users size={20} />
          <span>Contact Directory</span>
        </button>

        <button
          onClick={() => setActiveTab('heatmap')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'heatmap' 
              ? 'bg-emerald-50 text-emerald-700 font-semibold' 
              : 'text-zinc-500 hover:bg-zinc-50'
          }`}
        >
          <MapPin size={20} />
          <span>Issue Heatmap</span>
        </button>

        <button
          onClick={() => setActiveTab('rewards')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'rewards' 
              ? 'bg-emerald-50 text-emerald-700 font-semibold' 
              : 'text-zinc-500 hover:bg-zinc-50'
          }`}
        >
          <Gift size={20} />
          <span>Rewards & Benefits</span>
        </button>

        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'leaderboard' 
              ? 'bg-emerald-50 text-emerald-700 font-semibold' 
              : 'text-zinc-500 hover:bg-zinc-50'
          }`}
        >
          <Trophy size={20} />
          <span>Leaderboard</span>
        </button>

        <button
          onClick={() => setActiveTab('impact')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'impact' 
              ? 'bg-emerald-50 text-emerald-700 font-semibold' 
              : 'text-zinc-500 hover:bg-zinc-50'
          }`}
        >
          <Zap size={20} />
          <span>City Impact</span>
        </button>

        <div className="mt-auto pt-4 border-t border-zinc-100 space-y-4">
          <div className="px-4 py-4 hardware-card rounded-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-2 opacity-10">
              <Zap size={40} />
            </div>
            <div className="flex items-center justify-between mb-3">
              <span className="mono-label text-zinc-500">System Integrity</span>
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            </div>
            <div className="text-xs font-bold mb-2">AI Routing Precision</div>
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '98.4%' }}
                className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
              />
            </div>
            <div className="mt-3 flex justify-between items-end">
              <div>
                <div className="text-[14px] font-display font-bold">98.4%</div>
                <div className="text-[8px] mono-label text-zinc-500">v3.1-Flash-Lite</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-bold text-emerald-500">STABLE</div>
                <div className="text-[8px] mono-label text-zinc-500">Latency: 1.2s</div>
              </div>
            </div>
          </div>

          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full transition-all ${
              activeTab === 'settings' 
                ? 'bg-emerald-50 text-emerald-700 font-semibold' 
                : 'text-zinc-500 hover:bg-zinc-50'
            }`}
          >
            <Settings size={20} />
            <span className="text-sm font-medium">System Settings</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-zinc-200 flex flex-col items-center justify-between px-8 sticky top-0 z-20">
          <div className="flex items-center justify-between w-full h-full">
            <div className="flex items-center gap-6 flex-1 max-w-2xl">
            <div className="relative w-full group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-emerald-500 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Search complaints, departments, or citizens..." 
                className="w-full pl-12 pr-4 py-2.5 bg-zinc-100 border-transparent rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-6 ml-4">
            <button 
              onClick={() => setHackathonMode(!hackathonMode)}
              className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${
                hackathonMode ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
              }`}
            >
              <Award size={12} className={hackathonMode ? 'text-amber-400' : 'text-zinc-400'} />
              {hackathonMode ? 'Jury Mode: ON' : 'Jury Mode: OFF'}
            </button>
            
            <div className="h-8 w-[1px] bg-zinc-200" />

            <div className="flex items-center gap-3">
              {currentUser ? (
                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
                    <Zap size={14} className="text-emerald-500" />
                    <span className="text-xs font-bold">{userStats.credits} Credits</span>
                  </div>
                  <button 
                    onClick={handleRefresh}
                    className={`p-2.5 text-zinc-500 hover:bg-zinc-100 rounded-xl transition-all ${isRefreshing ? 'animate-spin text-emerald-600 bg-emerald-50' : ''}`}
                    title="Refresh System"
                  >
                    <RefreshCw size={20} />
                  </button>
                  <button className="relative p-2.5 text-zinc-500 hover:bg-zinc-100 rounded-xl transition-colors">
                    <Bell size={20} />
                    {notifications > 0 && (
                      <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white shadow-sm" />
                    )}
                  </button>
                  <div className="flex items-center gap-3">
                    <div className="text-right hidden md:block">
                      <div className="text-xs font-bold text-zinc-900">{currentUser.displayName}</div>
                      <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Citizen</div>
                    </div>
                    <div className="w-10 h-10 bg-zinc-100 rounded-xl overflow-hidden border-2 border-white shadow-sm ring-1 ring-zinc-200 cursor-pointer hover:ring-emerald-500 transition-all">
                      <img 
                        src={currentUser.photoURL || `https://picsum.photos/seed/${currentUser.uid}/100/100`} 
                        alt="User" 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <button 
                      onClick={logout}
                      className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                      title="Sign Out"
                    >
                      <LogOut size={20} />
                    </button>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={handleSignIn}
                  className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95"
                >
                  <LogIn size={16} />
                  Sign In
                </button>
              )}
            </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-6 md:p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'report' && (
              <motion.div
                key="report"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="mb-8 text-center">
                  <h2 className="text-3xl font-bold text-zinc-900 mb-2">How can we help?</h2>
                  <p className="text-zinc-500">Our AI agent will automatically categorize and route your grievance to the right department.</p>
                  {hackathonMode && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 flex items-center justify-center gap-4"
                    >
                      <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-50 text-emerald-600 rounded-md border border-emerald-100">
                        <Zap size={10} />
                        <span className="text-[9px] font-bold uppercase tracking-wider">Gemini 3.1 Flash</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-50 text-blue-600 rounded-md border border-blue-100">
                        <Globe size={10} />
                        <span className="text-[9px] font-bold uppercase tracking-wider">Zero-Shot Routing</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2 py-1 bg-purple-50 text-purple-600 rounded-md border border-purple-100">
                        <Users size={10} />
                        <span className="text-[9px] font-bold uppercase tracking-wider">Multi-Modal Input</span>
                      </div>
                    </motion.div>
                  )}
                </div>
                
                <ComplaintForm 
                  onComplaintSubmitted={handleComplaintSubmitted} 
                  existingComplaints={complaints}
                  onSupportDuplicate={handleSupportDuplicate}
                />

                <div className="mt-12 p-8 bg-emerald-50 rounded-[2.5rem] border border-emerald-100 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-6 opacity-10">
                    <Zap size={80} className="text-emerald-600" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-6 h-6 bg-emerald-600 text-white rounded-full flex items-center justify-center">
                        <Zap size={12} />
                      </div>
                      <h3 className="text-sm font-bold text-emerald-700 uppercase tracking-widest">AI Quick Solutions</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-white rounded-2xl shadow-sm border border-emerald-100">
                        <h4 className="text-xs font-bold text-zinc-900 mb-1">Waste Segregation</h4>
                        <p className="text-[11px] text-zinc-500 leading-relaxed">Separate dry and wet waste into blue and green bins respectively to speed up collection.</p>
                      </div>
                      <div className="p-4 bg-white rounded-2xl shadow-sm border border-emerald-100">
                        <h4 className="text-xs font-bold text-zinc-900 mb-1">Pothole Reporting</h4>
                        <p className="text-[11px] text-zinc-500 leading-relaxed">Ensure the photo clearly shows the depth and surrounding landmarks for faster location detection.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <VisualGuide />

                <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm">
                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                      <Globe size={20} />
                    </div>
                    <h3 className="font-bold text-zinc-900 mb-2">Open Innovation</h3>
                    <p className="text-sm text-zinc-500">Built on open standards for seamless integration with municipal systems.</p>
                  </div>
                  <div className="p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm">
                    <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-4">
                      <Zap size={20} />
                    </div>
                    <h3 className="font-bold text-zinc-900 mb-2">Agentic AI</h3>
                    <p className="text-sm text-zinc-500">Autonomous reasoning to ensure your complaint reaches the right desk instantly.</p>
                  </div>
                  <div className="p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm">
                    <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
                      <Users size={20} />
                    </div>
                    <h3 className="font-bold text-zinc-900 mb-2">Citizen First</h3>
                    <p className="text-sm text-zinc-500">Transparent tracking and automated status updates for every report.</p>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="max-w-6xl mx-auto"
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-zinc-900">Municipal Command Center</h2>
                    <p className="text-zinc-500">Real-time AI-driven routing and department analytics.</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-wider">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    Live System
                  </div>
                </div>

                <DepartmentDashboard complaints={complaints} />
              </motion.div>
            )}

            {activeTab === 'directory' && (
              <motion.div
                key="directory"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-6xl mx-auto"
              >
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-zinc-900">Civic Intelligence Directory</h2>
                  <p className="text-zinc-500">Official contact numbers and emergency helplines for all municipal departments.</p>
                </div>
                <CivicDirectory />
              </motion.div>
            )}

            {activeTab === 'heatmap' && (
              <motion.div
                key="heatmap"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-6xl mx-auto"
              >
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-zinc-900">Public Issue Heatmap</h2>
                  <p className="text-zinc-500">Visualizing city-wide problem hotspots to prioritize municipal response.</p>
                </div>
                <IssueHeatmap complaints={complaints} />
              </motion.div>
            )}

            {activeTab === 'rewards' && (
              <motion.div
                key="rewards"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-6xl mx-auto"
              >
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-zinc-900">Civic Rewards Program</h2>
                  <p className="text-zinc-500">Earn credits for verified reports and redeem them for municipal benefits.</p>
                </div>
                <RewardsDashboard 
                  stats={userStats} 
                  redeemableItems={REDEEMABLE_ITEMS}
                  onRedeem={handleRedeem}
                />
              </motion.div>
            )}

            {activeTab === 'leaderboard' && (
              <motion.div
                key="leaderboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-6xl mx-auto"
              >
                <Leaderboard 
                  contributors={contributors} 
                  currentUser={{
                    id: currentUser?.uid || 'me',
                    name: currentUser?.displayName || 'Citizen User',
                    points: userStats.credits,
                    avatar: currentUser?.photoURL || 'https://picsum.photos/seed/me/100/100',
                    rank: contributors.findIndex(c => c.id === currentUser?.uid) + 1 || 42,
                    badges: userStats.badges
                  }}
                />
              </motion.div>
            )}

            {activeTab === 'impact' && (
              <motion.div
                key="impact"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-6xl mx-auto"
              >
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-zinc-900">City Impact Feed</h2>
                  <p className="text-zinc-500">Real-time visualization of how your reports are transforming the city.</p>
                </div>
                <CityImpactFeed complaints={complaints} />
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-6xl mx-auto"
              >
                <SystemSettings currentUser={currentUser} userStats={userStats} />
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-zinc-900">Your Reported Issues</h2>
                  <button 
                    onClick={handleRefresh}
                    className={`p-2 text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all ${isRefreshing ? 'animate-spin text-emerald-600' : ''}`}
                    title="Refresh History"
                  >
                    <RefreshCw size={20} />
                  </button>
                </div>
                <div className="space-y-4">
                  {complaints.length === 0 ? (
                    <div className="text-center py-20 bg-white border border-dashed border-zinc-300 rounded-3xl">
                      <p className="text-zinc-400">You haven't reported any issues yet.</p>
                      <button 
                        onClick={() => setActiveTab('report')}
                        className="mt-4 text-emerald-600 font-semibold hover:underline"
                      >
                        Submit your first report
                      </button>
                    </div>
                  ) : (
                    complaints.map((complaint) => (
                      <div key={complaint.id} className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row gap-6">
                        {complaint.imageUrl && (
                          <div className="w-full md:w-32 h-32 rounded-xl overflow-hidden flex-shrink-0 border border-zinc-100">
                            <img 
                              src={complaint.imageUrl} 
                              alt="Complaint" 
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                complaint.priority === 'high' ? 'bg-red-100 text-red-700' : 
                                complaint.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 
                                'bg-emerald-100 text-emerald-700'
                              }`}>
                                {complaint.priority} Priority
                              </span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                complaint.status === ComplaintStatus.RESOLVED ? 'bg-emerald-100 text-emerald-700' : 
                                complaint.status === ComplaintStatus.ASSIGNED ? 'bg-blue-100 text-blue-700' : 
                                complaint.status === ComplaintStatus.UNDER_REVIEW ? 'bg-amber-100 text-amber-700' : 
                                'bg-zinc-100 text-zinc-700'
                              }`}>
                                {complaint.status}
                              </span>
                            </div>
                            <span className="text-xs text-zinc-400">
                              {new Date(complaint.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-zinc-900 mb-1">{complaint.problemDetected || complaint.category}</h3>
                          {complaint.problemDetected && <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">{complaint.category}</p>}
                          <p className="text-sm text-zinc-600 mb-4">{complaint.summary}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 shadow-sm relative overflow-hidden group">
                              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Zap size={40} className="text-emerald-600" />
                              </div>
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center">
                                  <Zap size={10} />
                                </div>
                                <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">AI Proposed Solution</div>
                              </div>
                              <p className="text-sm text-emerald-900 font-semibold leading-relaxed">{complaint.solution}</p>
                            </div>
                            <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 shadow-sm">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-5 h-5 bg-zinc-400 text-white rounded-full flex items-center justify-center">
                                  <Globe size={10} />
                                </div>
                                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Agentic Routing Logic</div>
                              </div>
                              <p className="text-xs text-zinc-500 italic leading-relaxed">{complaint.aiReasoning}</p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-500">
                                  <Users size={12} />
                                </div>
                                <span className="text-xs font-medium text-zinc-700">{complaint.department}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600">
                                  <ThumbsUp size={12} />
                                </div>
                                <span className="text-xs font-bold text-emerald-700">{complaint.supportCount || 0} supporters</span>
                              </div>
                              {complaint.location && (
                                <a 
                                  href={`https://www.google.com/maps?q=${complaint.location.lat},${complaint.location.lng}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                                >
                                  <MapPin size={12} />
                                  View on Map
                                </a>
                              )}
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-1 px-2 py-1 bg-zinc-50 rounded-lg border border-zinc-100">
                                {[1,2,3,4,5].map(star => (
                                  <Star key={`star-${star}`} size={10} className={star <= 4 ? "text-amber-400 fill-amber-400" : "text-zinc-300"} />
                                ))}
                              </div>
                              <button className="text-xs font-semibold text-emerald-600 flex items-center gap-1 hover:underline">
                                View Details <ChevronRight size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-3">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.9 }}
              className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border backdrop-blur-md ${
                toast.type === 'success' 
                  ? 'bg-emerald-900/90 text-white border-emerald-500/50' 
                  : 'bg-zinc-900/90 text-white border-zinc-700/50'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                toast.type === 'success' ? 'bg-emerald-500' : 'bg-blue-500'
              }`}>
                <Zap size={16} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold uppercase tracking-widest opacity-50">System Notification</span>
                <span className="text-sm font-medium">{toast.message}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
