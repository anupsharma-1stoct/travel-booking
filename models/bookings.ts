import { model, Schema } from 'mongoose';
import mongoose from 'mongoose';

const bookingSchema = new Schema({
  trip_id: {
    type: Schema.Types.ObjectId,
    required: [true, "Please select a trip..."],
    ref: "Trips"
  },
  user_id: {
    type: Schema.Types.ObjectId,
    required: [true, "Please select a user..."],
    ref: "User"
  },
  book_extra_charges_id: {
    type: Schema.Types.String,
    ref: "ExtraCharges"
  },
  adults: { type: Number, required: [true, "Please select at least a person..."] },
  childs: { type: Number, required: true, default: 0 },
  totalPrice: { type: Number, required: true, default: 0.0 },
  status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" },
  special_notes: { type: String },
  version: { type: Number, default: 1 },
  versionUpdatedAt: Date,
  isDeleted: { type: Boolean, required: true, default: false },
  deletedAt: Date
}, {
  timestamps: true,
  versionKey: false
});

const Bookings: any = mongoose.models.Bookings || model('Bookings', bookingSchema);

export { bookingSchema, Bookings };