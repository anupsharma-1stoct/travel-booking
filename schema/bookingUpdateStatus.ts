import Joi from "joi";

const bookingStatusUpdateSchema = Joi.object().keys({
  bookingId: Joi.string().required(),
  bookingStatus: Joi.string().required()
});
export default bookingStatusUpdateSchema