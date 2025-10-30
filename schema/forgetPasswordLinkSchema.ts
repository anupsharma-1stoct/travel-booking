import Joi from "joi";

const forgetPasswordLinkSchema = Joi.object().keys({
  email: Joi.string().email().required(),
});
export default forgetPasswordLinkSchema