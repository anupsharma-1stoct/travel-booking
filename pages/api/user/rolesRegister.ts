import { NextApiRequest, NextApiResponse } from "next";
import RolesModel from "../../../models/roles.model";
import dbConnect from "../../../utils/mongodb";
import { viewPermissions } from "../const/priviledges";
import { roles } from "../const/roles";

export default async function rolesRegister(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  await dbConnect()
  switch (method) {
    case 'GET':
      try {
        const allRolesDetails = await RolesModel.find({});
        return res.status(200).json({ success: true, data: allRolesDetails })
      } catch (error) {
        return res.status(400).json({ success: false, message: error })
      }
    case 'POST':
      try {
        let rolesEntry, permissionList
        for (const role of roles) {
          for (const permission of viewPermissions) {
            if (role.title === permission.adminTitle) {
              permissionList = permission.adminPermission
            } else if (role.title === permission.managerTitle) {
              permissionList = permission.managerPermission
            } else if (role.title === permission.userTitle) {
              permissionList = permission.userPermission
            }
          }
          const data = {
            name: role.name,
            title: role.title,
            priviledge: permissionList
          }
          rolesEntry = await RolesModel.updateOne(
            { title: role.title },
            {
              $set: data
            },
            {
              new: true,
              upsert: true
            }
          );
        }
        return res.status(200).json({ success: true, message: "Successfully added roles" })
      } catch (error) {
        console.log({ error });
        return res.status(400).json({ success: false, message: error })
      }
    default:
      return res.status(400).json({ success: false })
  }
}