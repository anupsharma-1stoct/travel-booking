import Joi from "joi";

const imageDeleteSchema = Joi.object().keys({
  type: Joi.string().required(),
  tripId: Joi.string().optional(),
  selectedImagesPublicId: Joi.array().items(Joi.string()).required(),
});
export default imageDeleteSchema