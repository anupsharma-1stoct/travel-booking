import { model, Schema } from 'mongoose';
import mongoose from 'mongoose';

const tourTypeSchema = new Schema({
  title: { type: String, required: true, unique: true },
  trip_tour_type_slug: { type: String, required: true },
  version: { type: Number, default: 1 },
  versionUpdatedAt: Date,
  isDeleted: { type: Boolean, required: true, default: false },
  deletedAt: Date
},
  {
    timestamps: true,
    versionKey: false
  });

const TourType: any = mongoose.models.TourTypes || model('TourTypes', tourTypeSchema);

export { TourType };