import Joi from "joi";

const imageUploadSchema = Joi.object().keys({
  image: Joi.any(),
  type: Joi.string().required(),
  tripId: Joi.string().optional(),
});
export default imageUploadSchema