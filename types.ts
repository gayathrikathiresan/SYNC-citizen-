
export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export enum Status {
  REPORTED = 'Reported',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved',
}

export enum IssueCategory {
  WATER_SUPPLY = 'Water Supply',
  DRAINAGE = 'Drainage',
  SANITATION = 'Sanitation',
  WASTE_MANAGEMENT = 'Waste Management',
  ELECTRICITY = 'Electricity',
  MUNICIPALITY = 'Municipality',
  ROAD_MAINTENANCE = 'Road Maintenance',
  OTHER = 'Other',
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
}

export interface Issue {
  id: string;
  category: string; // Can be from IssueCategory enum or custom string
  description: string;
  address: string;
  landmark?: string;
  location?: GeoLocation;
  audioNoteUrl?: string;
  priority: Priority;
  mediaFiles: MediaFile[];
  status: Status;
  reportedAt: Date;
  reportedBy: string; 
  priorityVotes: number;
}

export interface User {
  id: string;
  name: string;
  username: string;
  phone: string;
  email: string;
  address: string;
  password?: string; // Only used for mock auth, not stored in logged-in state
  profilePicUrl?: string;
}

export interface MediaFile {
    file: File;
    previewUrl: string;
    type: 'image' | 'video' | 'audio';
}
