import Complaint from '../models/Complaint.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

// @desc    Get all complaints
// @route   GET /api/complaints
// @access  Private (Officer, Admin)
export const getAllComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find()
      .populate('submittedBy', 'name email')
      .sort('-createdAt');

    // Transform data to match frontend interface
    const transformedComplaints = complaints.map(complaint => ({
      id: complaint._id.toString(),
      complaintNumber: complaint.complaintNumber,
      subject: complaint.subject,
      description: complaint.description,
      parcelNumber: complaint.parcelNumber,
      status: complaint.status,
      submittedBy: complaint.submittedByName,
      submittedAt: complaint.submittedAt,
      response: complaint.response,
      respondedAt: complaint.respondedAt,
      respondedBy: complaint.respondedBy,
    }));

    res.status(200).json(transformedComplaints);
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
export const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('submittedBy', 'name email');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    // Check if user owns the complaint or has proper role
    if (
      req.user.role === 'citizen' &&
      complaint.submittedBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this complaint',
      });
    }

    res.status(200).json(complaint);
  } catch (error) {
    next(error);
  }
};

// @desc    Get my complaints
// @route   GET /api/complaints/my
// @access  Private
export const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ submittedBy: req.user._id })
      .sort('-createdAt');

    // Transform data to match frontend interface
    const transformedComplaints = complaints.map(complaint => ({
      id: complaint._id.toString(),
      complaintNumber: complaint.complaintNumber,
      subject: complaint.subject,
      description: complaint.description,
      parcelNumber: complaint.parcelNumber,
      status: complaint.status,
      submittedBy: complaint.submittedByName,
      submittedAt: complaint.submittedAt,
      response: complaint.response,
      respondedAt: complaint.respondedAt,
      respondedBy: complaint.respondedBy,
    }));

    res.status(200).json(transformedComplaints);
  } catch (error) {
    next(error);
  }
};

// @desc    Create complaint
// @route   POST /api/complaints
// @access  Private
export const createComplaint = async (req, res, next) => {
  try {
    const { subject, description, parcelNumber } = req.body;

    const complaint = await Complaint.create({
      subject,
      description,
      parcelNumber,
      submittedBy: req.user._id,
      submittedByName: req.user.name,
    });

    // Create notification for user
    await Notification.create({
      user: req.user._id,
      message: `Your complaint ${complaint.complaintNumber} has been submitted successfully`,
      type: 'success',
    });

    // Create notifications for all officers and admins
    const officers = await User.find({ role: { $in: ['officer', 'admin'] }, isActive: true });
    const officerNotifications = officers.map(officer => ({
      user: officer._id,
      message: `New complaint ${complaint.complaintNumber} submitted by ${req.user.name}`,
      type: 'info',
    }));
    await Notification.insertMany(officerNotifications);

    res.status(201).json(complaint);
  } catch (error) {
    next(error);
  }
};

// @desc    Respond to complaint
// @route   PATCH /api/complaints/:id/respond
// @access  Private (Officer, Admin)
export const respondToComplaint = async (req, res, next) => {
  try {
    const { response, status } = req.body;

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    complaint.response = response;
    complaint.status = status;
    complaint.respondedAt = Date.now();
    complaint.respondedBy = req.user.name;

    await complaint.save();

    // Create notification for complaint submitter
    await Notification.create({
      user: complaint.submittedBy,
      message: `Your complaint ${complaint.complaintNumber} has received a response`,
      type: 'info',
    });

    res.status(200).json(complaint);
  } catch (error) {
    next(error);
  }
};