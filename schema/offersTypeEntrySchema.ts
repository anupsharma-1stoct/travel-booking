import Joi from "joi";

const offersTypeEntrySchema = Joi.object().keys({
  title: Joi.string().required(),
});
export default offersTypeEntrySchema