import { model, models, Schema } from 'mongoose';

const travelStylesSchema: Schema = new Schema({
  title: { type: String, unique: true, required: true },
  trip_travel_style_slug: { type: String, required: true },
  version: { type: Number, default: 1 },
  versionUpdatedAt: Date,
  isDeleted: { type: Boolean, required: true, default: false },
  deletedAt: Date
}, {
  timestamps: true,
  versionKey: false
});

const TravelStyles = models['TravelStyles'] || model('TravelStyles', travelStylesSchema);

export { TravelStyles }; 