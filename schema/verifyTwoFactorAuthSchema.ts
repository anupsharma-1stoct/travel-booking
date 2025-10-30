import Joi from "joi";

const verifyTwoFactorAuthSchema = Joi.object().keys({
  username: Joi.string().email().required(),
  twoFactorAuthOtp: Joi.string().required(),
  loginUniqueId: Joi.string().required()
});
export default verifyTwoFactorAuthSchema