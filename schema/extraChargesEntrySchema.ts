import Joi from "joi";

const extraChargesEntrySchema = Joi.object().keys({
  title: Joi.string().required(),
  price: Joi.number().required()
});
export default extraChargesEntrySchema