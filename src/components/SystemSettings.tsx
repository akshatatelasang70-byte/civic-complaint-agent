import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Moon, 
  Globe, 
  Shield, 
  Smartphone, 
  Zap, 
  ChevronRight,
  User as UserIcon,
  LogOut,
  Camera,
  X,
  Save
} from 'lucide-react';
import { User } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db, logout, handleFirestoreError, OperationType } from '../firebase';
import { UserStats } from '../types';

interface SystemSettingsProps {
  currentUser: User | null;
  userStats: UserStats;
}

export default function SystemSettings({ currentUser, userStats }: SystemSettingsProps) {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('English');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [newName, setNewName] = useState(currentUser?.displayName || '');
  const [newAvatar, setNewAvatar] = useState(currentUser?.photoURL || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleUpdateProfile = async () => {
    if (!currentUser) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'profiles', currentUser.uid), {
        name: newName,
        avatar: newAvatar
      });
      setIsEditingProfile(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `profiles/${currentUser.uid}`);
    } finally {
      setIsSaving(false);
    }
  };

  const settingsGroups = [
    {
      title: 'Preferences',
      items: [
        { 
          id: 'notifications', 
          label: 'Push Notifications', 
          icon: <Bell size={20} />, 
          type: 'toggle', 
          value: notifications, 
          onChange: setNotifications,
          desc: 'Get real-time updates on your reports'
        },
        { 
          id: 'dark-mode', 
          label: 'Dark Mode', 
          icon: <Moon size={20} />, 
          type: 'toggle', 
          value: darkMode, 
          onChange: setDarkMode,
          desc: 'Easier on the eyes in low light'
        },
        { 
          id: 'language', 
          label: 'System Language', 
          icon: <Globe size={20} />, 
          type: 'select', 
          value: language, 
          options: ['English', 'Hindi', 'Marathi', 'Spanish'],
          onChange: setLanguage,
          desc: 'Choose your preferred language'
        }
      ]
    },
    {
      title: 'Security & Privacy',
      items: [
        { 
          id: 'auth', 
          label: 'Account Security', 
          icon: <Shield size={20} />, 
          type: 'link', 
          desc: 'Manage your biometric and password settings'
        },
        { 
          id: 'devices', 
          label: 'Linked Devices', 
          icon: <Smartphone size={20} />, 
          type: 'link', 
          desc: 'Manage devices where you are logged in'
        }
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">System Settings</h2>
          <p className="text-zinc-500">Configure your CivicAgent experience and account preferences.</p>
        </div>
        {currentUser && (
          <button 
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-red-100 transition-colors"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <div className="hardware-card p-6 rounded-3xl text-center">
            <div className="w-24 h-24 bg-zinc-100 rounded-full mx-auto mb-4 border-4 border-white shadow-xl flex items-center justify-center overflow-hidden relative group">
              <img 
                src={currentUser?.photoURL || `https://picsum.photos/seed/${currentUser?.uid || 'me'}/100/100`} 
                alt="Profile" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
              <button 
                onClick={() => setIsEditingProfile(true)}
                className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Camera className="text-white" size={24} />
              </button>
            </div>
            <h3 className="font-bold text-zinc-900">{currentUser?.displayName || 'Citizen User'}</h3>
            <p className="text-xs text-zinc-500 mb-4">Member since March 2026</p>
            <button 
              onClick={() => setIsEditingProfile(true)}
              className="w-full py-2 bg-zinc-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-800 transition-colors"
            >
              Edit Profile
            </button>
          </div>

          <div className="hardware-card p-6 rounded-3xl bg-emerald-600 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Zap size={60} />
            </div>
            <div className="text-[10px] font-bold text-emerald-200 uppercase tracking-widest mb-1">System Status</div>
            <div className="text-xl font-bold mb-4">All Systems Go</div>
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold">
                <span>AI Core</span>
                <span className="text-emerald-200">99.9%</span>
              </div>
              <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white w-[99.9%]" />
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-8">
          {settingsGroups.map((group) => (
            <div key={group.title} className="space-y-4">
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-[0.2em] ml-4">{group.title}</h3>
              <div className="bg-white border border-zinc-200 rounded-[2rem] overflow-hidden shadow-sm">
                {group.items.map((item, idx) => (
                  <div 
                    key={item.id} 
                    className={`p-6 flex items-center justify-between hover:bg-zinc-50 transition-colors ${
                      idx !== group.items.length - 1 ? 'border-b border-zinc-100' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-zinc-100 text-zinc-600 rounded-xl flex items-center justify-center">
                        {item.icon}
                      </div>
                      <div>
                        <div className="font-bold text-zinc-900">{item.label}</div>
                        <div className="text-xs text-zinc-500">{item.desc}</div>
                      </div>
                    </div>

                    {item.type === 'toggle' && (
                      <button 
                        onClick={() => item.onChange?.(!item.value)}
                        className={`w-12 h-6 rounded-full transition-all relative ${
                          item.value ? 'bg-emerald-500' : 'bg-zinc-300'
                        }`}
                      >
                        <motion.div 
                          animate={{ x: item.value ? 24 : 4 }}
                          className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                        />
                      </button>
                    )}

                    {item.type === 'select' && (
                      <select 
                        value={item.value as string}
                        onChange={(e) => item.onChange?.(e.target.value)}
                        className="bg-zinc-100 border-none rounded-xl px-4 py-2 text-sm font-bold text-zinc-700 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                      >
                        {(item.options || []).map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    )}

                    {item.type === 'link' && (
                      <ChevronRight size={20} className="text-zinc-300" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <AnimatePresence>
        {isEditingProfile && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-8 border-b border-zinc-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-zinc-900">Edit Profile</h3>
                  <p className="text-xs text-zinc-500">Update your public identity</p>
                </div>
                <button 
                  onClick={() => setIsEditingProfile(false)}
                  className="p-2 hover:bg-zinc-100 rounded-full transition-colors"
                >
                  <X size={20} className="text-zinc-400" />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Full Name</label>
                  <input 
                    type="text" 
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Avatar URL</label>
                  <div className="flex gap-3">
                    <input 
                      type="text" 
                      value={newAvatar}
                      onChange={(e) => setNewAvatar(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                    />
                    <div className="w-12 h-12 rounded-xl border border-zinc-200 overflow-hidden flex-shrink-0">
                      <img src={newAvatar || 'https://picsum.photos/seed/placeholder/100/100'} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    onClick={() => setIsEditingProfile(false)}
                    className="flex-1 py-3 bg-zinc-100 text-zinc-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleUpdateProfile}
                    disabled={isSaving}
                    className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSaving ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Save size={16} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
