export type ProjectCategory = 'vibe' | 'academic' | 'booking';

export interface Booking {
  id: string;
  fullName: string;
  businessName: string;
  email: string;
  whatsappNumber: string;
  projectType: string;
  budget: number; // in Naira
  description: string;
  fileName?: string;
  fileSize?: string;
  fileData?: string; // base64 representation if any
  preferredDeadline: string;
  status: 'Pending' | 'Reviewing' | 'In Progress' | 'Deploying' | 'Active';
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  description: string;
  features: string[];
  techUsed: string[];
  imageUrl: string;
  views: number;
  clientReview?: {
    author: string;
    role: string;
    text: string;
    rating: number;
  };
}

export interface ServicePlan {
  id: string;
  name: string;
  priceNaira: string;
  numericPrice: number;
  description: string;
  features: string[];
  isPopular?: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  message: string;
  module: 'GIT' | 'BUILD' | 'SYSTEM' | 'DOCKER';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
