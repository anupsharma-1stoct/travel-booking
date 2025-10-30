import Joi from "joi";

const tourTypeEntrySchema = Joi.object().keys({
  title: Joi.string().required()
});
export default tourTypeEntrySchema