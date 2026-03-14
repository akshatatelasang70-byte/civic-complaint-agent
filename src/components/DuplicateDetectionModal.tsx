import React from 'react';
import { motion } from 'motion/react';
import { AlertCircle, MapPin, ThumbsUp, X, Zap, ArrowRight } from 'lucide-react';
import { Complaint, DuplicateCheckResult } from '../types';

interface DuplicateDetectionModalProps {
  duplicateResult: DuplicateCheckResult;
  existingComplaint: Complaint;
  onClose: () => void;
  onSupport: (complaintId: string) => void;
  onContinue: () => void;
}

const DuplicateDetectionModal: React.FC<DuplicateDetectionModalProps> = ({
  duplicateResult,
  existingComplaint,
  onClose,
  onSupport,
  onContinue
}) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-zinc-200"
      >
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center">
                <AlertCircle size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-zinc-900">Possible Duplicate</h3>
                <p className="text-zinc-500 text-xs">AI detected a similar issue nearby</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-zinc-400 hover:bg-zinc-100 rounded-xl transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest">Similarity Score</span>
              <span className="text-sm font-black text-amber-700">{duplicateResult.probability}%</span>
            </div>
            <div className="w-full h-1.5 bg-amber-200/50 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${duplicateResult.probability}%` }}
                className="h-full bg-amber-500"
              />
            </div>
            <p className="mt-3 text-xs text-amber-800 leading-relaxed font-medium">
              {duplicateResult.reasoning}
            </p>
          </div>

          <div className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Existing Complaint</div>
          <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 mb-8">
            <div className="flex items-center gap-4 mb-4">
              {existingComplaint.imageUrl && (
                <img 
                  src={existingComplaint.imageUrl} 
                  alt="Existing" 
                  className="w-16 h-16 rounded-xl object-cover border border-zinc-200"
                  referrerPolicy="no-referrer"
                />
              )}
              <div>
                <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">{existingComplaint.category}</div>
                <h4 className="font-bold text-zinc-900 line-clamp-1">{existingComplaint.summary}</h4>
                <div className="flex items-center gap-1.5 text-zinc-500 text-[10px] mt-1">
                  <MapPin size={10} />
                  <span>{duplicateResult.distance}m away</span>
                  <span>•</span>
                  <span>{existingComplaint.supportCount} supporters</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed italic">
              "{existingComplaint.content}"
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <button 
              onClick={() => onSupport(existingComplaint.id)}
              className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all active:scale-95 shadow-lg shadow-emerald-600/20"
            >
              <ThumbsUp size={18} />
              Support Existing Issue (+10 Credits)
            </button>
            <button 
              onClick={onContinue}
              className="w-full py-4 bg-zinc-100 text-zinc-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all active:scale-95"
            >
              <ArrowRight size={18} />
              Continue with New Report
            </button>
          </div>
          
          <p className="mt-6 text-center text-[10px] text-zinc-400 font-medium uppercase tracking-widest">
            Supporting existing issues helps prioritize them for faster resolution
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default DuplicateDetectionModal;
