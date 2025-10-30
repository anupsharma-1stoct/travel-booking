import Joi from "joi";

const verifyNewUserEmailOtpSchema = Joi.object().keys({
  email: Joi.string().email().required(),
  emailVerifyOtp: Joi.string().required()
});
export default verifyNewUserEmailOtpSchema