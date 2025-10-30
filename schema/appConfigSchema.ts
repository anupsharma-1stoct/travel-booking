import Joi from "joi";

const appConfigCrudSchema = Joi.object().keys({
  AdminEmailId: Joi.string().email().required(),
  type: Joi.string().required()
});
export default appConfigCrudSchema