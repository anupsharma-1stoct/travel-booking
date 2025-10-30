import Joi from "joi";

const signUpSchema = Joi.object().keys({
  fullName: Joi.string().max(40).required(),
  email: Joi.string().email().required(),
  mobile: Joi.number().optional().allow(),
  city: Joi.string().optional().allow(''),
  userpassword: Joi.string().optional().allow('')
});
export default signUpSchema