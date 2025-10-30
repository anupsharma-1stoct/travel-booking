import { NextApiRequest, NextApiResponse } from "next";
import UserModel from "../../../models/user.model";
import updateUserByAdminSchema from "../../../schema/updateUserByAdminSchema";
import dbConnect from "../../../utils/mongodb";
import { PriviledgeList } from "../const/priviledges";
import userCapabilitiesAccess from "../decorator/userCapabilitiesAccess";
import userRoleAccess from "../decorator/userRoleAccess";
import { authUser } from "../middleware/authUser";

const updateRoles = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const { selectedUserId, selectedRoles, userAccountStatus } = req.body
  const validationError: any = updateUserByAdminSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    await dbConnect()
    switch (method) {
      case 'POST':
        try {
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.USER.CAPABILITIES.EDIT
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const updatedUserDetails = await UserModel.findByIdAndUpdate(selectedUserId, { $set: { role: selectedRoles, active: userAccountStatus } })
                if (updatedUserDetails) {
                  return res.status(200).json({ success: true, message: "Successfully updated user roles" })
                } else {
                  return res.status(400).json({ success: false, message: 'User does not exist' })
                }
              } else {
                return res.status(400).json({ success: false, message: userCapabilities.message })
              }
            } else {
              return res.status(400).json({ success: false, message: roleDetails.message })
            }
          } else {
            return res.status(400).json({ success: false, message: authUserDetails.message })
          }
        } catch (error: any) {
          if (error.statusCode) {
            return res.status(error.statusCode).json({ success: false, error: error })
          } else {
            return res.status(400).json({ success: false, error: error })
          }
        }
      default:
        return res.status(400).json({ success: false })
    }
  }
}
export default updateRoles