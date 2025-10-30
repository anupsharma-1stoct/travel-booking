import Joi from "joi";

const paginationSchema = Joi.object().keys({
  pagination: Joi.number().required()
});
export default paginationSchema