import Joi from "joi";

const facilityEntrySchema = Joi.object().keys({
  title: Joi.string().required()
});
export default facilityEntrySchema