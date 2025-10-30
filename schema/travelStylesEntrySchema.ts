import Joi from "joi";

const travelStylesEntrySchema = Joi.object().keys({
  title: Joi.string().required()
});
export default travelStylesEntrySchema