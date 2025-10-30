import { model, models, Schema } from 'mongoose';

const tripSchema: Schema = new Schema({
  title: { type: String, required: [true, "Title required..."], unique: true, trim: true },
  description: { type: String, required: true },
  trip_tour_type_id: {
    type: Schema.Types.String,
    ref: "TourType"
  },
  trip_travel_styles_id: {
    type: Schema.Types.String,
    ref: "TravelStyles"
  },
  trip_facilities_id: {
    type: Schema.Types.String,
    ref: "Facilities"
  },
  price: { type: Number, required: true },
  country: { type: String, required: true },
  state: { type: String, required: true },
  city: { type: String, required: true },
  geoLat: { type: Number, required: true },
  geoLong: { type: Number, required: true },
  start_date: { type: Date, required: true },
  end_date: { type: Date, required: [true, "end date required..."], trim: true },
  duration: { type: Number, required: true },
  version: { type: Number, default: 1 },
  imagePath: {
    type: [String]
  },
  imagePublicId: {
    type: [String]
  },
  versionUpdatedAt: Date,
  isDeleted: { type: Boolean, required: true, default: false },
  deletedAt: Date
}, {
  timestamps: true,
  versionKey: false
});

const Trips = models['Trips'] || model('Trips', tripSchema);

export { Trips };