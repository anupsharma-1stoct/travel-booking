import { model, models, Schema } from "mongoose";

const OffersTypeSchema: Schema = new Schema(
  {
    title: {
      type: String,
      unique: true,
      trim: true,
      required: true
    },
    offers_type_slug: {
      type: String,
      required: true
    },
    description: {
      type: String
    },
    offer_category_details: {
      type: [JSON]
    },
    version: { type: Number, default: 1 },
    versionUpdatedAt: Date,
    isDeleted: { type: Boolean, required: true, default: false },
    deletedAt: Date
  },
  {
    timestamps: true,
    versionKey: false
  }
)

const OfferTypeModel = models['OffersType'] || model('OffersType', OffersTypeSchema);
export default OfferTypeModel