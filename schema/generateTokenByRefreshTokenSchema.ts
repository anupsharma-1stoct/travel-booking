import Joi from "joi";

const generateTokenByRefreshTokenSchema = Joi.object().keys({
  refreshToken: Joi.string().required()
});
export default generateTokenByRefreshTokenSchema