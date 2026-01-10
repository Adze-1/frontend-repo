import Parcel from '../models/Parcel.js';

// @desc    Get all parcels
// @route   GET /api/parcels
// @access  Private
export const getAllParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find().sort('-createdAt');
    res.status(200).json(parcels);
  } catch (error) {
    next(error);
  }
};

// @desc    Get parcel by ID
// @route   GET /api/parcels/:id
// @access  Private
export const getParcelById = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    res.status(200).json(parcel);
  } catch (error) {
    next(error);
  }
};

// @desc    Verify parcel
// @route   POST /api/parcels/verify
// @access  Private
export const verifyParcel = async (req, res, next) => {
  try {
    const { parcelNumber, location } = req.body;

    let parcel = null;

    if (parcelNumber) {
      parcel = await Parcel.findOne({ parcelNumber });
    } else if (location) {
      parcel = await Parcel.findOne({
        location: { $regex: location, $options: 'i' }
      });
    }

    res.status(200).json(parcel);
  } catch (error) {
    next(error);
  }
};

// @desc    Upload survey data
// @route   POST /api/parcels/:id/survey
// @access  Private (Surveyor, Admin)
export const uploadSurvey = async (req, res, next) => {
  try {
    const { geoJsonData } = req.body;

    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    parcel.geoJsonData = geoJsonData;
    parcel.status = 'verified';

    // Extract coordinates from GeoJSON if available
    if (geoJsonData && geoJsonData.coordinates) {
      parcel.coordinates = geoJsonData.coordinates;
    }

    await parcel.save();

    res.status(200).json(parcel);
  } catch (error) {
    next(error);
  }
};