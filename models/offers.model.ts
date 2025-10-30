import { model, models, Schema } from "mongoose";

const OffersSchema: Schema = new Schema(
  {
    title: {
      type: String,
      unique: true,
      trim: true,
      required: true
    },
    trip_id: {
      type: Schema.Types.ObjectId,
      required: [true, "Please select a trip..."],
      ref: "Trips"
    },
    description: {
      type: String
    },
    offer_type_id: {
      type: Schema.Types.String,
      required: [true, "Please select a offer type.."],
      ref: "OffersType"
    },
    version: { type: Number, default: 1 },
    versionUpdatedAt: Date,
    isDeleted: { type: Boolean, required: true, default: false },
    deletedAt: Date,
  },
  {
    timestamps: true,
    versionKey: false
  }
)

const OfferModel = models['Offers'] || model('Offers', OffersSchema);

export default OfferModel