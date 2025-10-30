import Joi from "joi";

const bookingEntrySchema = Joi.object().keys({
  tripId: Joi.string().required(),
  extraChargesSlug: Joi.string().required(),
  adults: Joi.number().required(),
  childs: Joi.number().required(),
  special_notes: Joi.string().optional().allow()
});
export default bookingEntrySchema