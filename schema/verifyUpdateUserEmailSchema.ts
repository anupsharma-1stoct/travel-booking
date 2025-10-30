import Joi from "joi";

const verifyUpdateUserEmailSchema = Joi.object().keys({
  oldUserEmail: Joi.string().email().required(),
  newUserEmail: Joi.string().email().required(),
  updateEmailVerifyOtp: Joi.string().required(),
  updateEmailUniqueId: Joi.string().required()
});
export default verifyUpdateUserEmailSchema