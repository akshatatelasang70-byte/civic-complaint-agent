export enum ComplaintStatus {
  SUBMITTED = "Submitted",
  UNDER_REVIEW = "Under Review",
  ASSIGNED = "Assigned to Officer",
  RESOLVED = "Resolved"
}

export enum Department {
  ROADS = "Public Works Department (Roads & Infrastructure)",
  SANITATION = "Sanitation Department (Garbage Collection)",
  WATER = "Water Supply Department",
  ELECTRICITY = "Electricity / Streetlight Maintenance",
  DRAINAGE = "Drainage and Sewerage Department",
  EMERGENCY = "Emergency Civic Control Room",
  UNKNOWN = "Unknown"
}

export interface Complaint {
  id: string;
  timestamp: number;
  type: 'text' | 'image' | 'voice';
  content: string;
  imageUrl?: string;
  audioUrl?: string;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  category: string;
  department: Department;
  priority: 'low' | 'medium' | 'high';
  status: ComplaintStatus;
  summary: string;
  problemDetected?: string;
  solution: string;
  aiReasoning: string;
  supportCount: number;
}

export interface AIAnalysisResult {
  isCivicIssue: boolean;
  rejectionMessage?: string;
  category: string;
  department: Department;
  priority: 'low' | 'medium' | 'high';
  summary: string;
  problemDetected?: string;
  solution: string;
  reasoning: string;
}

export interface Contributor {
  id: string;
  name: string;
  points: number;
  avatar: string;
  rank: number;
  badges: Badge[];
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  dateEarned?: number;
}

export interface RedeemableItem {
  id: string;
  title: string;
  description: string;
  cost: number;
  icon: string;
  category: 'transport' | 'parking' | 'municipal' | 'community' | 'tax' | 'event';
}

export interface UserStats {
  credits: number;
  totalReports: number;
  verifiedReports: number;
  impactScore: number;
  badges: Badge[];
  redemptionHistory: {
    itemId: string;
    timestamp: number;
    cost: number;
  }[];
}

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  probability: number;
  linkedComplaintId?: string;
  distance?: number;
  suggestedAction: 'create' | 'merge';
  reasoning: string;
}
