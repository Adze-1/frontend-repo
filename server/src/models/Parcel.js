import mongoose from 'mongoose';

const parcelSchema = new mongoose.Schema({
  parcelNumber: {
    type: String,
    required: true,
    unique: true,
  },
  location: {
    type: String,
    required: true,
  },
  area: {
    type: Number,
    required: true,
  },
  owner: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'disputed'],
    default: 'pending',
  },
  coordinates: {
    type: [[Number]],
    default: [],
  },
  geoJsonData: {
    type: mongoose.Schema.Types.Mixed,
  },
}, {
  timestamps: true,
});

const Parcel = mongoose.model('Parcel', parcelSchema);

export default Parcel;