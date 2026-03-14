import React, { useState, useRef, useEffect } from 'react';
import { Camera, Mic, Send, Image as ImageIcon, X, Loader2, MapPin, StopCircle, MessageSquare, Circle, RefreshCw, ChevronLeft, Zap, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeComplaint, checkDuplicateComplaint, calculateDistance } from '../services/aiService';
import { Complaint, ComplaintStatus, Department, AIAnalysisResult, DuplicateCheckResult } from '../types';
import DuplicateDetectionModal from './DuplicateDetectionModal';

interface ComplaintFormProps {
  onComplaintSubmitted: (complaint: Complaint) => void;
  existingComplaints: Complaint[];
  onSupportDuplicate: (complaintId: string) => void;
}

interface CameraViewProps {
  onCapture: (dataUrl: string) => void;
  onClose: () => void;
}

function CameraView({ onCapture, onClose }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: 'environment',
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          } 
        });
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
      } catch (err) {
        console.error("Camera error:", err);
        alert("Could not access camera. Please ensure you have granted permissions.");
        onClose();
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const capture = () => {
    if (videoRef.current) {
      setFlash(true);
      setTimeout(() => setFlash(false), 150);
      
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        // Add a small delay to let the flash be seen
        setTimeout(() => {
          onCapture(canvas.toDataURL('image/jpeg', 0.8));
        }, 100);
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 bg-black overflow-hidden"
    >
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        className="w-full h-full object-cover" 
      />
      
      <AnimatePresence>
        {flash && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white z-[60]"
          />
        )}
      </AnimatePresence>

      {/* Controls Overlay */}
      <div className="absolute inset-0 flex flex-col justify-between p-8 pointer-events-none z-[70]">
        <div className="flex justify-start">
          <button 
            onClick={onClose} 
            className="pointer-events-auto flex items-center gap-2 px-5 py-2.5 bg-black/40 backdrop-blur-xl text-white rounded-2xl hover:bg-black/60 transition-all active:scale-95 border border-white/10"
          >
            <ChevronLeft size={20} />
            <span className="text-sm font-bold tracking-tight">Back</span>
          </button>
        </div>
        
        <div className="flex flex-col items-center gap-6 pb-12">
          <div className="px-4 py-2 bg-black/40 backdrop-blur-md rounded-full border border-white/10">
            <span className="text-[10px] font-bold text-white uppercase tracking-[0.2em]">Live AI Analysis Active</span>
          </div>
          
          <button 
            onClick={capture} 
            className="pointer-events-auto w-24 h-24 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center border-4 border-white active:scale-90 transition-all shadow-[0_0_50px_rgba(0,0,0,0.5)]"
          >
            <div className="w-18 h-18 bg-white rounded-full flex items-center justify-center shadow-inner">
              <Camera size={32} className="text-zinc-900" />
            </div>
          </button>
          
          <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">Tap to capture civic issue</p>
        </div>
      </div>

      {/* Grid Overlay for better framing */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-1/3 w-full h-[1px] bg-white" />
        <div className="absolute top-2/3 w-full h-[1px] bg-white" />
        <div className="absolute left-1/3 h-full w-[1px] bg-white" />
        <div className="absolute left-2/3 h-full w-[1px] bg-white" />
      </div>
    </motion.div>
  );
}

export default function ComplaintForm({ onComplaintSubmitted, existingComplaints, onSupportDuplicate }: ComplaintFormProps) {
  const [text, setText] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [audio, setAudio] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [nearbyComplaints, setNearbyComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    if (location && existingComplaints.length > 0) {
      const nearby = existingComplaints.filter(c => {
        if (!c.location || c.status === 'Resolved') return false;
        const dist = calculateDistance(location.lat, location.lng, c.location.lat, c.location.lng);
        return dist < 300; // Show issues within 300m
      }).slice(0, 3);
      setNearbyComplaints(nearby);
    } else {
      setNearbyComplaints([]);
    }
  }, [location, existingComplaints]);

  // Helper for distance calculation in UI
  const getDist = (lat: number, lng: number) => {
    if (!location) return 0;
    return Math.round(calculateDistance(location.lat, location.lng, lat, lng));
  };
  const [duplicateResult, setDuplicateResult] = useState<DuplicateCheckResult | null>(null);
  const [pendingComplaint, setPendingComplaint] = useState<Complaint | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  useEffect(() => {
    handleGetLocation();
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const handleGetLocation = () => {
    if (!navigator.geolocation) return;
    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setIsGettingLocation(false);
      },
      () => setIsGettingLocation(false)
    );
  };

  const startCamera = () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Camera not supported on this browser/device.");
      return;
    }
    setShowCamera(true);
  };

  // --- VOICE LOGIC ---
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup Visualizer
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateLevel = () => {
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          setAudioLevel(average);
          animationFrameRef.current = requestAnimationFrame(updateLevel);
        }
      };
      updateLevel();

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setAudio(reader.result as string);
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
        if (audioContextRef.current) audioContextRef.current.close();
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        setAudioLevel(0);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mic error:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastResult, setLastResult] = useState<AIAnalysisResult | null>(null);
  const [rejectionError, setRejectionError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text && !image && !audio) return;

    setIsAnalyzing(true);
    setRejectionError(null);
    try {
      const result = await analyzeComplaint(
        text, 
        image || undefined, 
        audio || undefined,
        image ? 'image/jpeg' : (audio ? 'audio/webm' : undefined)
      );
      
      if (!result.isCivicIssue) {
        setRejectionError(result.rejectionMessage || "The input does not appear to represent a civic issue.");
        setIsAnalyzing(false);
        return;
      }

      const newComplaint: Complaint = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        type: audio ? 'voice' : (image ? 'image' : 'text'),
        content: text || (audio ? "Voice Complaint" : "Image Complaint"),
        imageUrl: image || undefined,
        audioUrl: audio || undefined,
        location: location || undefined,
        category: result.category,
        department: result.department,
        priority: result.priority,
        status: ComplaintStatus.SUBMITTED,
        summary: result.summary,
        problemDetected: result.problemDetected,
        solution: result.solution,
        aiReasoning: result.reasoning,
        supportCount: 0
      };

      // Check for duplicates
      const dupResult = await checkDuplicateComplaint(newComplaint, existingComplaints);
      if (dupResult.isDuplicate && dupResult.probability > 70) {
        setDuplicateResult(dupResult);
        setPendingComplaint(newComplaint);
        setLastResult(result);
        setIsAnalyzing(false);
        return;
      }

      finalizeSubmission(newComplaint, result);
    } catch (error) {
      console.error(error);
      alert("Analysis failed. Please try again.");
      setIsAnalyzing(false);
    }
  };

  const finalizeSubmission = (complaint: Complaint, result: AIAnalysisResult) => {
    onComplaintSubmitted(complaint);
    setLastResult(result);
    setShowSuccessModal(true);
    handleClear();
    setDuplicateResult(null);
    setPendingComplaint(null);
  };

  const handleClear = () => {
    setText('');
    setImage(null);
    setAudio(null);
    setLocation(null);
    setRejectionError(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="glass-panel p-8 rounded-[2rem] shadow-2xl border-white/40 mb-8 relative overflow-hidden group">
        {/* Success Modal */}
        <AnimatePresence>
          {showSuccessModal && lastResult && (
            <motion.div 
              key="success-modal"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 z-[60] bg-white/95 backdrop-blur-xl p-10 flex flex-col items-center text-center"
            >
              <motion.div 
                initial={{ rotate: -10, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                className="w-20 h-20 bg-emerald-600 text-white rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-emerald-600/30"
              >
                <Zap size={40} />
              </motion.div>
              <h3 className="text-3xl font-bold text-zinc-900 mb-3 tracking-tight">Issue Routed!</h3>
              <div className="mb-8 max-w-sm">
                <p className="text-zinc-500 mb-1">Detected: <strong className="text-zinc-900">{lastResult.problemDetected}</strong></p>
                <p className="text-zinc-500 mb-1">Category: <strong className="text-zinc-900">{lastResult.category}</strong></p>
                <p className="text-zinc-500 mb-1">Dispatched to: <strong className="text-zinc-900">{lastResult.department}</strong></p>
                <div className="mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100">
                  <Zap size={14} className="text-emerald-500" />
                  <span className="text-sm font-bold">+{lastResult.priority === 'high' ? 50 : (lastResult.priority === 'medium' ? 30 : 20)} Credits Earned</span>
                </div>
              </div>
              
              <div className="w-full bg-zinc-900 rounded-3xl p-6 mb-8 text-left shadow-2xl shadow-zinc-900/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Zap size={80} className="text-emerald-500" />
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-5 h-5 bg-emerald-500 text-white rounded-full flex items-center justify-center">
                    <Zap size={10} />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em]">AI Action Plan</span>
                </div>
                <p className="text-sm text-zinc-100 font-medium leading-relaxed relative z-10">{lastResult.solution}</p>
              </div>

              <button 
                onClick={() => setShowSuccessModal(false)}
                className="px-12 py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all active:scale-95 shadow-lg shadow-zinc-900/20"
              >
                Close Agent View
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Camera Overlay */}
        <AnimatePresence>
          {showCamera && (
            <CameraView 
              key="camera-view"
              onCapture={(dataUrl) => {
                setImage(dataUrl);
                setShowCamera(false);
              }}
              onClose={() => setShowCamera(false)}
            />
          )}
        </AnimatePresence>

        {/* Duplicate Detection Modal */}
        <AnimatePresence>
          {duplicateResult && pendingComplaint && (
            <DuplicateDetectionModal
              duplicateResult={duplicateResult}
              existingComplaint={existingComplaints.find(c => c.id === duplicateResult.linkedComplaintId)!}
              onClose={() => {
                setDuplicateResult(null);
                setPendingComplaint(null);
              }}
              onSupport={(id) => {
                onSupportDuplicate(id);
                setDuplicateResult(null);
                setPendingComplaint(null);
                handleClear();
              }}
              onContinue={() => {
                if (pendingComplaint && lastResult) {
                  finalizeSubmission(pendingComplaint, lastResult);
                }
              }}
            />
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 hardware-card rounded-2xl flex items-center justify-center shadow-2xl shadow-zinc-900/40">
              <Zap size={24} className="text-emerald-500" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-lg tracking-tight">Civic Intelligence Agent</h3>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="mono-label text-[8px]">Neural Routing Active</span>
              </div>
            </div>
          </div>
          
          {isRecording && (
            <div className="flex items-center gap-3 px-4 py-2 bg-red-50 rounded-2xl border border-red-100">
              <div className="flex gap-1 items-end h-4">
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={`audio-wave-${i}`}
                    animate={{ height: [4, Math.max(4, (audioLevel / 255) * 16 * (i + 1) / 3), 4] }}
                    transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.05 }}
                    className="w-1 bg-red-500 rounded-full"
                  />
                ))}
              </div>
              <span className="text-[10px] font-bold text-red-600 uppercase tracking-widest animate-pulse">Live Audio</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-[1.5rem] opacity-0 group-focus-within:opacity-20 transition-opacity blur" />
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's happening in your neighborhood? Describe the issue, upload a photo, or record a voice note..."
              className="relative w-full h-40 p-6 bg-zinc-50 border border-zinc-200 rounded-[1.5rem] focus:bg-white focus:ring-0 focus:border-emerald-500 transition-all resize-none text-base leading-relaxed placeholder:text-zinc-400"
            />
            
            <div className="absolute bottom-4 left-4 flex items-center gap-2">
              <button
                type="button"
                onClick={startCamera}
                className="p-3 text-zinc-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all active:scale-90"
                title="Live Camera"
              >
                <Camera size={20} />
              </button>
              
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-3 text-zinc-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all active:scale-90"
                title="Upload Photo"
              >
                <ImageIcon size={20} />
              </button>
              
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={`p-3 rounded-2xl transition-all active:scale-90 ${
                  isRecording 
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' 
                    : 'text-zinc-500 hover:text-emerald-600 hover:bg-emerald-50'
                }`}
                title={isRecording ? "Stop Recording" : "Voice Complaint"}
              >
                {isRecording ? <StopCircle size={20} /> : <Mic size={20} />}
              </button>

              <div className="w-[1px] h-6 bg-zinc-200 mx-1" />

              <button
                type="button"
                onClick={handleGetLocation}
                className={`p-3 rounded-2xl transition-all active:scale-90 ${
                  location 
                    ? 'text-emerald-600 bg-emerald-50 border border-emerald-100' 
                    : 'text-zinc-500 hover:text-emerald-600 hover:bg-emerald-50'
                }`}
                title="Tag Location"
              >
                {isGettingLocation ? <Loader2 size={20} className="animate-spin" /> : <MapPin size={20} />}
              </button>
            </div>

            <div className="absolute bottom-4 right-4 flex items-center gap-3">
              <button
                type="button"
                onClick={handleClear}
                disabled={isAnalyzing || (!text && !image && !audio && !location)}
                className="px-4 py-2 text-zinc-400 hover:text-zinc-600 font-bold text-xs uppercase tracking-widest transition-all disabled:opacity-0"
              >
                Reset
              </button>
              
              <button
                type="submit"
                disabled={isAnalyzing || (!text && !image && !audio)}
                className="px-8 py-3 bg-zinc-900 text-white rounded-2xl font-bold flex items-center gap-3 hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-zinc-900/20 active:scale-95"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 size={20} className="animate-spin text-emerald-500" />
                    <span className="mono-label text-white">Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Send size={20} />
                    <span>Deploy Report</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {nearbyComplaints.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertCircle size={14} className="text-amber-600" />
                    <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest">Nearby Active Issues</span>
                  </div>
                  <div className="space-y-2">
                    {nearbyComplaints.map(c => (
                      <div key={c.id} className="flex items-center justify-between p-3 bg-white rounded-xl border border-amber-100 shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center text-xs font-bold">
                            {c.category.charAt(0)}
                          </div>
                          <div>
                            <div className="text-[10px] font-bold text-zinc-900 line-clamp-1">{c.summary}</div>
                            <div className="text-[8px] text-zinc-500 uppercase tracking-tighter">
                              {getDist(c.location!.lat, c.location!.lng)}m away • {c.supportCount} supporters
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSupportDuplicate(c.id)}
                          className="px-3 py-1.5 bg-amber-600 text-white rounded-lg text-[10px] font-bold hover:bg-amber-700 transition-all active:scale-95"
                        >
                          Support
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {rejectionError && (
              <motion.div
                key="rejection-error"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 bg-red-50 border border-red-100 rounded-2xl flex gap-3 items-start shadow-sm"
              >
                <AlertCircle className="text-red-500 flex-shrink-0" size={20} />
                <div>
                  <h4 className="text-xs font-bold text-red-700 uppercase tracking-widest mb-1">Validation Failed</h4>
                  <p className="text-sm text-red-600 leading-relaxed">{rejectionError}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />

          <div className="flex flex-wrap gap-3">
            <AnimatePresence>
              {image && (
                <motion.div
                  key="image-preview"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative"
                >
                  <img
                    src={image}
                    alt="Preview"
                    className="h-20 w-20 object-cover rounded-xl border-2 border-white shadow-md"
                    referrerPolicy="no-referrer"
                  />
                  <button
                    type="button"
                    onClick={() => setImage(null)}
                    className="absolute -top-2 -right-2 p-1 bg-white border border-zinc-200 rounded-full text-zinc-500 hover:text-red-500 shadow-sm"
                  >
                    <X size={12} />
                  </button>
                </motion.div>
              )}

              {audio && (
                <motion.div
                  key="audio-preview"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative flex items-center gap-2 p-2 bg-emerald-50 border border-emerald-100 rounded-xl"
                >
                  <div className="w-8 h-8 bg-emerald-600 text-white rounded-full flex items-center justify-center">
                    <Mic size={14} />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 uppercase">Voice Ready</span>
                  <button
                    type="button"
                    onClick={() => setAudio(null)}
                    className="p-1 text-zinc-400 hover:text-red-500"
                  >
                    <X size={12} />
                  </button>
                </motion.div>
              )}

              {location && (
                <motion.div
                  key="location-preview"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative flex items-center gap-2 p-2 bg-blue-50 border border-blue-100 rounded-xl"
                >
                  <MapPin size={14} className="text-blue-600" />
                  <span className="text-[10px] font-bold text-blue-700 uppercase">GPS Tagged</span>
                  <button
                    type="button"
                    onClick={() => setLocation(null)}
                    className="p-1 text-zinc-400 hover:text-red-500"
                  >
                    <X size={12} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>

      <div className="flex items-center justify-center gap-8 text-zinc-400">
        <button 
          onClick={startCamera}
          className="flex flex-col items-center gap-1 hover:text-emerald-600 transition-colors group"
        >
          <div className="w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center group-hover:border-emerald-200 group-hover:bg-emerald-50">
            <Camera size={18} />
          </div>
          <span className="text-[10px] uppercase font-bold tracking-tighter">Live Cam</span>
        </button>
        <button 
          onClick={isRecording ? stopRecording : startRecording}
          className={`flex flex-col items-center gap-1 transition-colors group ${isRecording ? 'text-red-500' : 'hover:text-emerald-600'}`}
        >
          <div className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${isRecording ? 'border-red-200 bg-red-50 animate-pulse' : 'border-zinc-200 group-hover:border-emerald-200 group-hover:bg-emerald-50'}`}>
            <Mic size={18} />
          </div>
          <span className="text-[10px] uppercase font-bold tracking-tighter">{isRecording ? 'Recording' : 'Voice AI'}</span>
        </button>
        <button 
          onClick={handleGetLocation}
          className={`flex flex-col items-center gap-1 transition-colors group ${location ? 'text-blue-600' : 'hover:text-emerald-600'}`}
        >
          <div className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${location ? 'border-blue-200 bg-blue-50' : 'border-zinc-200 group-hover:border-emerald-200 group-hover:bg-emerald-50'}`}>
            {isGettingLocation ? <Loader2 size={18} className="animate-spin" /> : <MapPin size={18} />}
          </div>
          <span className="text-[10px] uppercase font-bold tracking-tighter">GPS Tag</span>
        </button>
      </div>
    </div>
  );
}
