import Joi from "joi";

const resetPasswordSchema = Joi.object().keys({
  email: Joi.string().email().required(),
  oldPassword: Joi.string().required(),
  newPassword: Joi.string().required()
});
export default resetPasswordSchema