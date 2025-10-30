import Joi from "joi";

const updateUserByAdminSchema = Joi.object().keys({
  selectedUserId: Joi.string().required(),
  selectedRoles: Joi.string().required(),
  userAccountStatus: Joi.boolean().required()
});
export default updateUserByAdminSchema