// Mock API for testing without backend
import type { AuthResponse } from './auth.api';
import type { Application } from './applications.api';
import type { Complaint } from './complaints.api';
import type { Parcel } from './parcels.api';

// Mock data storage
const mockUsers = new Map();

// Sample applications data
const mockApplications: Application[] = [
  {
    id: 'app-1',
    applicationNumber: 'APP-2024-0001',
    applicantName: 'Current User',
    applicantEmail: 'user@example.com',
    applicantPhone: '+237 670 123 456',
    parcelLocation: 'Bastos, Yaoundé, Centre Region',
    area: 2500,
    status: 'approved',
    documents: ['land_survey_doc.pdf', 'ownership_proof.pdf'],
    submittedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
    reviewedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    reviewedBy: 'Officer John Smith',
    comments: 'All documents verified and approved',
  },
  {
    id: 'app-2',
    applicationNumber: 'APP-2024-0002',
    applicantName: 'Current User',
    applicantEmail: 'user@example.com',
    applicantPhone: '+237 670 123 456',
    parcelLocation: 'Mvog-Mbi, Yaoundé, Centre Region',
    area: 1800,
    status: 'under_review',
    documents: ['survey_report.pdf', 'id_card.pdf'],
    submittedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
  },
  {
    id: 'app-3',
    applicationNumber: 'APP-2024-0003',
    applicantName: 'Current User',
    applicantEmail: 'user@example.com',
    applicantPhone: '+237 670 123 456',
    parcelLocation: 'Essos, Yaoundé, Centre Region',
    area: 3200,
    status: 'pending',
    documents: ['application_form.pdf', 'location_map.pdf'],
    submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
  },
  {
    id: 'app-4',
    applicationNumber: 'APP-2024-0004',
    applicantName: 'Current User',
    applicantEmail: 'user@example.com',
    applicantPhone: '+237 670 123 456',
    parcelLocation: 'Mimboman, Yaoundé, Centre Region',
    area: 1200,
    status: 'pending',
    documents: ['property_deed.pdf'],
    submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
  },
  {
    id: 'app-5',
    applicationNumber: 'APP-2024-0005',
    applicantName: 'Current User',
    applicantEmail: 'user@example.com',
    applicantPhone: '+237 670 123 456',
    parcelLocation: 'Odza, Douala, Littoral Region',
    area: 4500,
    status: 'rejected',
    documents: ['application.pdf'],
    submittedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(), // 45 days ago
    reviewedAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
    reviewedBy: 'Officer Jane Doe',
    comments: 'Incomplete documentation. Please resubmit with proper land survey documents.',
  },
];

// Sample complaints data
const mockComplaints: Complaint[] = [
  {
    id: 'complaint-1',
    complaintNumber: 'COMP-2024-0001',
    subject: 'Delayed Application Review',
    description: 'My application APP-2024-0002 has been under review for over 2 weeks without any update.',
    parcelNumber: 'P-2024-002',
    status: 'in_progress',
    submittedBy: 'Current User',
    submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
  },
  {
    id: 'complaint-2',
    complaintNumber: 'COMP-2024-0002',
    subject: 'Incorrect Parcel Information',
    description: 'The parcel boundary information shown in the system does not match the actual survey data.',
    parcelNumber: 'P-2024-005',
    status: 'open',
    submittedBy: 'Current User',
    submittedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
  },
  {
    id: 'complaint-3',
    complaintNumber: 'COMP-2024-0003',
    subject: 'Document Upload Issue',
    description: 'Unable to upload survey documents larger than 5MB. Need assistance.',
    status: 'resolved',
    submittedBy: 'Current User',
    submittedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 days ago
    response: 'The file size limit has been increased to 10MB. Please try uploading again.',
    respondedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
    respondedBy: 'Support Team',
  },
];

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

let applicationCounter = 6;
let complaintCounter = 4;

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
export const USE_MOCK_API = false;