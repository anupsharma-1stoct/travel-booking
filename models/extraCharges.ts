import { model, Schema } from 'mongoose';
import mongoose from 'mongoose';

const extraChargesSchema = new Schema({
  title: { type: String, unique: true, required: true, trim: true },
  price: { type: Number, required: true },
  extra_charges_slug: { type: String, required: true },
  version: { type: Number, default: 1 },
  versionUpdatedAt: Date,
  isDeleted: { type: Boolean, required: true, default: false },
  deletedAt: Date
},
  {
    timestamps: true,
    versionKey: false
  });

const ExtraCharges: any = mongoose.models.ExtraCharges || model('ExtraCharges', extraChargesSchema);

export { ExtraCharges };