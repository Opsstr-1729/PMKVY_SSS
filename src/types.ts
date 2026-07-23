export interface Course {
  sNo: number;
  district: string;
  institutionName: string;
  sector: string;
  jobRole: string;
  // Enhanced metadata fields for a highly polished production-grade experience
  durationHours?: number;
  eligibility?: string;
  trainingType?: 'OJT' | 'Classroom' | 'Hybrid';
  contactPhone?: string;
  contactEmail?: string;
  aboutRole?: string;
}

export interface FilterState {
  district: string;
  sector: string;
  searchQuery: string;
}
