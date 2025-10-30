import RolesModel from "../../../models/roles.model";
import dbConnect from "../../../utils/mongodb";

export default async function userCapabilitiesAccess(rolesPriviledge: any, rolesTitle: string[]) {
  let data: any = {}
  try {
    await dbConnect()
    const getRolesPriviledgeByTitle = await RolesModel.findOne({ title: rolesTitle })
    if (getRolesPriviledgeByTitle) {
      if (getRolesPriviledgeByTitle.priviledge.includes(rolesPriviledge)) {
        data.status = true,
          data.message = "Success"
      } else {
        data.status = false,
          data.message = "You don't have permission to access.please upgrade your priviledge"
      }
    } else {
      data.status = false
      data.message = "No roles is match for this user"
    }
  } catch (error) {
    data.status = false,
      data.message = error
  }
  return data
}