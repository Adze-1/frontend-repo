// Mock API for testing without backend
import type { AuthResponse } from './auth.api';
import type { Application } from './applications.api';
import type { Complaint } from './complaints.api';
import type { Parcel } from './parcels.api';

// Mock data storage
const mockUsers = new Map();
const mockApplications: Application[] = [];
const mockComplaints: Complaint[] = [];
const mockParcels: Parcel[] = [
  {
    id: '1',
    parcelNumber: 'P-2024-001',
    location: 'Yaoundé, Centre Region',
    area: 1500,
    owner: 'John Doe',
    status: 'verified',
    coordinates: [],
    createdAt: new Date().toISOString(),
  },
];

let applicationCounter = 1;
let complaintCounter = 1;

export const mockApi = {
  // Auth endpoints
  login: async (email: string, password: string): Promise<AuthResponse> => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
    
    const user = Array.from(mockUsers.values()).find((u: any) => u.email === email);
    
    if (!user || user.password !== password) {
      throw new Error('Invalid email or password');
    }
    
    const { password: _, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      token: `mock-jwt-token-${Date.now()}`,
    };
  },

  register: async (data: any): Promise<AuthResponse> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check if user already exists
    const existingUser = Array.from(mockUsers.values()).find((u: any) => u.email === data.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const user = {
      id: `user-${mockUsers.size + 1}`,
      name: data.name,
      email: data.email,
      role: data.role,
      password: data.password, // In real app, this would be hashed
    };

    mockUsers.set(user.id, user);

    const { password: _, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      token: `mock-jwt-token-${Date.now()}`,
    };
  },

  // Applications endpoints
  getAllApplications: async (): Promise<Application[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockApplications;
  },

  getMyApplications: async (): Promise<Application[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockApplications;
  },

  createApplication: async (data: any): Promise<Application> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const application: Application = {
      id: `app-${applicationCounter}`,
      applicationNumber: `APP-2024-${String(applicationCounter).padStart(4, '0')}`,
      applicantName: 'Current User',
      applicantEmail: 'user@example.com',
      applicantPhone: '+237 XXX XXX XXX',
      parcelLocation: data.parcelLocation,
      area: data.area,
      status: 'pending',
      documents: data.documents?.map((f: File) => f.name) || [],
      submittedAt: new Date().toISOString(),
    };

    mockApplications.push(application);
    applicationCounter++;
    return application;
  },

  // Complaints endpoints
  getAllComplaints: async (): Promise<Complaint[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockComplaints;
  },

  getMyComplaints: async (): Promise<Complaint[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockComplaints;
  },

  createComplaint: async (data: any): Promise<Complaint> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const complaint: Complaint = {
      id: `complaint-${complaintCounter}`,
      complaintNumber: `COMP-2024-${String(complaintCounter).padStart(4, '0')}`,
      subject: data.subject,
      description: data.description,
      parcelNumber: data.parcelNumber,
      status: 'open',
      submittedBy: 'Current User',
      submittedAt: new Date().toISOString(),
    };

    mockComplaints.push(complaint);
    complaintCounter++;
    return complaint;
  },

  // Parcels endpoints
  verifyParcel: async (data: any): Promise<Parcel | null> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (data.parcelNumber) {
      return mockParcels.find(p => p.parcelNumber === data.parcelNumber) || null;
    }
    
    if (data.location) {
      return mockParcels.find(p => p.location.toLowerCase().includes(data.location.toLowerCase())) || null;
    }
    
    return null;
  },
};

// Flag to enable/disable mock API
export const USE_MOCK_API = true;