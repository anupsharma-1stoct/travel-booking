import Joi from "joi";

const verifyTwoFactorStatusUpdateSchema = Joi.object().keys({
  username: Joi.string().email().required(),
  twoFactorStatusUpdateOtp: Joi.string().required(),
  twoFactorStatusUniqueId: Joi.string().required(),
  twoFactorSignInStatus: Joi.string().required()
});
export default verifyTwoFactorStatusUpdateSchema