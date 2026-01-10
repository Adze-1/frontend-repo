import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Application from '../models/Application.js';
import Parcel from '../models/Parcel.js';
import Complaint from '../models/Complaint.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    await Application.deleteMany({});
    await Parcel.deleteMany({});
    await Complaint.deleteMany({});

    console.log('Cleared existing data');

    // Create users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@dlmas.com',
        password: 'password123',
        phone: '+237 600 000 001',
        role: 'admin',
      },
      {
        name: 'Officer John',
        email: 'officer@dlmas.com',
        password: 'password123',
        phone: '+237 600 000 002',
        role: 'officer',
      },
      {
        name: 'Surveyor Jane',
        email: 'surveyor@dlmas.com',
        password: 'password123',
        phone: '+237 600 000 003',
        role: 'surveyor',
      },
      {
        name: 'Citizen User',
        email: 'citizen@dlmas.com',
        password: 'password123',
        phone: '+237 670 123 456',
        role: 'citizen',
      },
    ]);

    console.log('Created users');

    // Create parcels
    const parcels = await Parcel.create([
      {
        parcelNumber: 'P-2024-001',
        location: 'Bastos, Yaoundé, Centre Region',
        area: 2500,
        owner: 'Jean Dupont',
        status: 'verified',
        coordinates: [[3.8667, 11.5167], [3.8670, 11.5170], [3.8665, 11.5172], [3.8663, 11.5168]],
      },
      {
        parcelNumber: 'P-2024-002',
        location: 'Mvog-Mbi, Yaoundé, Centre Region',
        area: 1800,
        owner: 'Marie Kouam',
        status: 'verified',
        coordinates: [[3.8600, 11.5100], [3.8605, 11.5105], [3.8598, 11.5108], [3.8596, 11.5102]],
      },
      {
        parcelNumber: 'P-2024-003',
        location: 'Essos, Yaoundé, Centre Region',
        area: 3200,
        owner: 'Paul Ndongo',
        status: 'pending',
        coordinates: [],
      },
    ]);

    console.log('Created parcels');

    // Create applications
    const citizenUser = users.find(u => u.role === 'citizen');
    const year = new Date().getFullYear();
    
    await Application.create({
      applicationNumber: `APP-${year}-0001`,
      applicant: citizenUser._id,
      applicantName: citizenUser.name,
      applicantEmail: citizenUser.email,
      applicantPhone: citizenUser.phone,
      parcelLocation: 'Bastos, Yaoundé, Centre Region',
      area: 2500,
      status: 'approved',
      documents: ['land_survey_doc.pdf', 'ownership_proof.pdf'],
      submittedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      reviewedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      reviewedBy: 'Officer John',
      comments: 'All documents verified and approved',
    });

    await Application.create({
      applicationNumber: `APP-${year}-0002`,
      applicant: citizenUser._id,
      applicantName: citizenUser.name,
      applicantEmail: citizenUser.email,
      applicantPhone: citizenUser.phone,
      parcelLocation: 'Mvog-Mbi, Yaoundé, Centre Region',
      area: 1800,
      status: 'under_review',
      documents: ['survey_report.pdf', 'id_card.pdf'],
      submittedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    });

    await Application.create({
      applicationNumber: `APP-${year}-0003`,
      applicant: citizenUser._id,
      applicantName: citizenUser.name,
      applicantEmail: citizenUser.email,
      applicantPhone: citizenUser.phone,
      parcelLocation: 'Essos, Yaoundé, Centre Region',
      area: 3200,
      status: 'pending',
      documents: ['application_form.pdf', 'location_map.pdf'],
      submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    });

    console.log('Created applications');

    // Create complaints
    await Complaint.create({
      complaintNumber: `COMP-${year}-0001`,
      subject: 'Delayed Application Review',
      description: 'My application has been under review for over 2 weeks without any update.',
      parcelNumber: 'P-2024-002',
      status: 'in_progress',
      submittedBy: citizenUser._id,
      submittedByName: citizenUser.name,
      submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    });

    await Complaint.create({
      complaintNumber: `COMP-${year}-0002`,
      subject: 'Incorrect Parcel Information',
      description: 'The parcel boundary information shown in the system does not match the actual survey data.',
      parcelNumber: 'P-2024-003',
      status: 'open',
      submittedBy: citizenUser._id,
      submittedByName: citizenUser.name,
      submittedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    });

    console.log('Created complaints');

    console.log('\n=== Seed completed successfully ===');
    console.log('\nTest credentials:');
    console.log('Admin: admin@dlmas.com / password123');
    console.log('Officer: officer@dlmas.com / password123');
    console.log('Surveyor: surveyor@dlmas.com / password123');
    console.log('Citizen: citizen@dlmas.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();