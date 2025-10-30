import { model, Schema } from 'mongoose';
import mongoose from 'mongoose';

const contactFormSchema = new Schema({
  firstName: { type: String, required: true, unique: true, trim: true },
  lastName: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, lowercase: true, unique: true, trim: true },
  mobile: { type: Number, required: true, unique: true },
  message: { type: String },
  version: { type: Number, default: 1 },
  versionUpdatedAt: Date,
  isDeleted: { type: Boolean, required: true, default: false },
  deletedAt: Date
}, {
  timestamps: true,
  versionKey: false
});

const ContactForm: any = mongoose.models.ContactForm || model('ContactForm', contactFormSchema);

export { ContactForm };