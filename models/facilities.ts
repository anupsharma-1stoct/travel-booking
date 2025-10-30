import { model, Schema } from 'mongoose';
import mongoose from 'mongoose';

const facilitiesSchema = new Schema({
  title: { type: String, unique: true, required: true },
  trip_facilities_slug: { type: String, required: true },
  version: { type: Number, default: 1 },
  versionUpdatedAt: Date,
  isDeleted: { type: Boolean, required: true, default: false },
  deletedAt: Date
}, {
  timestamps: true,
  versionKey: false
});

const Facilities: any = mongoose.models.Facilities || model('Facilities', facilitiesSchema);

export { Facilities };