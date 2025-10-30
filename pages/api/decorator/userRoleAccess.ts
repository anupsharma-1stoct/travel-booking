import UserModel from "../../../models/user.model";

export default async function userRoleAccess(types: string[], loginUserInput: any) {
  let data: any = {}
  try {
    const getUserDetails = await UserModel.findOne({ _id: loginUserInput }).lean()
    if (getUserDetails) {
      let userType = getUserDetails?.role;
      if (types.includes(userType)) {
        data.status = true,
        data.role = userType,
          data.message = "Success"
      } else {
        data.status = false,
          data.message = "You don't have permission to access. please upgrade your roles"
      }
    } else {
      data.status = false,
        data.message = "User not found"
    }
  } catch (error) {
    data.status = false,
      data.message = error
  }
  return data
}