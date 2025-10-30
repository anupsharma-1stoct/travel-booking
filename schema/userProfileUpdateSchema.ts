import Joi from "joi";

const userProfileSchema = Joi.object().keys({
  // birthdate: Joi.date().iso(),
  // email: Joi.string().email().required(),
  newFullName: Joi.string().required(),
  newMobile: Joi.string().required(),
  newCity: Joi.string().required(),
});
export default userProfileSchema