export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: 'patient' | 'practitioner';
  dateOfBirth?: string;
  phone?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  userType: 'patient' | 'practitioner';
  dateOfBirth?: string;
  phone?: string;
  address?: string;
  practitionerId?: string; // For patient registration
  licenseNumber?: string; // For practitioner registration
  specialization?: string; // For practitioner registration
}

export interface AuthResponse {
  user: User;
  token: string;
}