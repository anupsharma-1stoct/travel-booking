import Joi from "joi";

const tripsEntrySchema = Joi.object().keys({
  title: Joi.string().required(),
  description: Joi.string().required(),
  trip_tour_type_id: Joi.string().required(),
  price: Joi.number().required(),
  trip_travel_styles_id: Joi.string().required(),
  trip_facilities_id: Joi.string().required(),
  country: Joi.string().required(),
  state: Joi.string().required(),
  city: Joi.string().required(),
  geoLat: Joi.number().required(),
  geoLong: Joi.number().required(),
  start_date: Joi.date().iso().required(),
  end_date: Joi.date().iso().required(),
});
export default tripsEntrySchema