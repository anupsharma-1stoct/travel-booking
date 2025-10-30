import Joi from "joi";

const offerEntrySchema = Joi.object().keys({
  title: Joi.string().required(),
  tripId: Joi.string().required(),
  offerTypeId: Joi.string().required()
});
export default offerEntrySchema