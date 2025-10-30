import Joi from "joi";

const contactEntrySchema = Joi.object().keys({
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  email: Joi.string().email().required(),
  mobile: Joi.number().required(),
  message: Joi.string().optional()
});
export default contactEntrySchema