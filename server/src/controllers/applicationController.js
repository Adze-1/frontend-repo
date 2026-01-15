import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

// @desc    Get all applications
// @route   GET /api/applications
// @access  Private (Officer, Surveyor, Admin)
export const getAllApplications = async (req, res, next) => {
  try {
    const applications = await Application.find()
      .populate('applicant', 'name email')
      .sort('-createdAt');

    // Transform data to match frontend interface
    const transformedApplications = applications.map(app => ({
      id: app._id.toString(),
      applicationNumber: app.applicationNumber,
      applicantName: app.applicantName,
      applicantEmail: app.applicantEmail,
      applicantPhone: app.applicantPhone,
      parcelLocation: app.parcelLocation,
      area: app.area,
      status: app.status,
      documents: app.documents,
      submittedAt: app.submittedAt,
      reviewedAt: app.reviewedAt,
      reviewedBy: app.reviewedBy,
      comments: app.comments,
    }));

    res.status(200).json(transformedApplications);
  } catch (error) {
    next(error);
  }
};

// @desc    Get application by ID
// @route   GET /api/applications/:id
// @access  Private
export const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('applicant', 'name email');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Check if user owns the application or has proper role
    if (
      req.user.role === 'citizen' &&
      application.applicant._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this application',
      });
    }

    res.status(200).json(application);
  } catch (error) {
    next(error);
  }
};

// @desc    Get my applications
// @route   GET /api/applications/my
// @access  Private
export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .sort('-createdAt');

    // Transform data to match frontend interface
    const transformedApplications = applications.map(app => ({
      id: app._id.toString(),
      applicationNumber: app.applicationNumber,
      applicantName: app.applicantName,
      applicantEmail: app.applicantEmail,
      applicantPhone: app.applicantPhone,
      parcelLocation: app.parcelLocation,
      area: app.area,
      status: app.status,
      documents: app.documents,
      submittedAt: app.submittedAt,
      reviewedAt: app.reviewedAt,
      reviewedBy: app.reviewedBy,
      comments: app.comments,
    }));

    res.status(200).json(transformedApplications);
  } catch (error) {
    next(error);
  }
};

// @desc    Create application
// @route   POST /api/applications
// @access  Private
export const createApplication = async (req, res, next) => {
  try {
    const { parcelLocation, area } = req.body;

    const documents = req.files ? req.files.map(file => file.filename) : [];

    const application = await Application.create({
      applicant: req.user._id,
      applicantName: req.user.name,
      applicantEmail: req.user.email,
      applicantPhone: req.user.phone,
      parcelLocation,
      area,
      documents,
    });

    // Create notification for user
    await Notification.create({
      user: req.user._id,
      message: `Your application ${application.applicationNumber} has been submitted successfully`,
      type: 'success',
    });

    // Create notifications for all officers and admins
    const officers = await User.find({ role: { $in: ['officer', 'admin'] }, isActive: true });
    const officerNotifications = officers.map(officer => ({
      user: officer._id,
      message: `New application ${application.applicationNumber} submitted by ${req.user.name}`,
      type: 'info',
    }));
    await Notification.insertMany(officerNotifications);

    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status
// @route   PATCH /api/applications/:id/status
// @access  Private (Officer, Admin)
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, comments } = req.body;

    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    application.status = status;
    application.comments = comments;
    application.reviewedAt = Date.now();
    application.reviewedBy = req.user.name;

    await application.save();

    // Create notification for applicant
    await Notification.create({
      user: application.applicant,
      message: `Your application ${application.applicationNumber} status has been updated to ${status}`,
      type: status === 'approved' ? 'success' : status === 'rejected' ? 'error' : 'info',
    });

    res.status(200).json(application);
  } catch (error) {
    next(error);
  }
};