import Joi from "joi";

const forgetPasswordSchema = Joi.object().keys({
  forgetPwToken: Joi.string().required(),
  newPassword: Joi.string().required()
});
export default forgetPasswordSchema