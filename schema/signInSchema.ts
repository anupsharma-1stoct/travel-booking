import Joi from "joi";

const signInSchema = Joi.object().keys({
  username: Joi.string().email().required(),
  password: Joi.string().required()
});
export default signInSchema