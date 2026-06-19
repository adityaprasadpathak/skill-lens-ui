export type Role = 'SUPER_ADMIN' | 'ORG_ADMIN' | 'INSTRUCTOR' | 'STUDENT';

export interface Organization {
  id: number;
  name: string;
  logo: string;
  website: string;
  contactPerson: string;
  subscriptionPlan: string;
  activeStatus: boolean;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  college?: string;
  experience?: string;
  skills?: string[];
  organization?: Organization;
  overallScore?: number;
  ranking?: number;
}

export interface AuthResponse {
  token: string;
  email: string;
  role: Role;
  name?: string;
  id?: number;
  organizationId?: number;
  organization?: Organization;
}

export interface Question {
  id: number;
  technology: string;
  topic: string;
  difficulty: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  createdBy: string;
  approved: boolean;
}
