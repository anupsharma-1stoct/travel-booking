import dbConnect from '../../../utils/mongodb';
import UserModel from '../../../models/user.model'
import { NextApiRequest, NextApiResponse } from 'next';
import { authUser } from '../middleware/authUser';
import userRoleAccess from '../decorator/userRoleAccess';
import { priviledge, PriviledgeList, userAction } from '../const/priviledges';
import sortBy from 'sort-by'
import RolesModel from '../../../models/roles.model';

export default async function getCurrentUserDetails(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  await dbConnect()
  switch (method) {
    case 'GET':
      try {
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const currentUserExists = await UserModel.findOne({ _id: req.headers.userId }).select(['-passwordSalt', '-passwordHash']).lean();
          if (!currentUserExists) {
            return res.status(400).json({ success: false, message: "No user found" })
          } else {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER', 'USER'], req.headers.userId)
            if (roleDetails.status) {
              const filterRoleDetails = await RolesModel.findOne({ title: roleDetails.role }).lean();
              if (filterRoleDetails) {
                const permissionList: any[] = [];
                const allPermissions: [
                  string,
                  {
                    LABEL: string;
                    ORDER: number;
                    CAPABILITIES: Partial<{ [key in userAction]: number }>;
                  }
                ][] = [...Object.entries(PriviledgeList)];

                for (const [propertyKey, propertyValues] of allPermissions) {
                  const permissionObj: Partial<
                    {
                      [key in userAction]: number;
                    }
                  > = {};
                  Object.entries(propertyValues.CAPABILITIES).forEach(([permissionName, permissionID]) => {
                    const hasCapability = !!filterRoleDetails.priviledge.find((capability: number) => capability === permissionID);
                    if (hasCapability) {
                      permissionObj[permissionName as userAction] = permissionID;
                    }
                  });

                  permissionList.push({
                    name: propertyKey as priviledge,
                    label: propertyValues.LABEL,
                    capabilities: permissionObj,
                  });
                }
                const sortedPermissionList = permissionList.sort(sortBy('label'));
                return res.status(200).json({
                  success: true, data: {
                    currentUserDetails: currentUserExists,
                    currentUserPermission: sortedPermissionList
                  }
                })
              } else {
                return res.status(400).json({ success: false, message: "Role Details is not available" })
              }
            } else {
              return res.status(400).json({ success: false, message: roleDetails.message })
            }
          }
        } else {
          return res.status(400).json({ success: false, message: authUserDetails.message })
        }
      } catch (error: any) {
        if (error.statusCode) {
          res.status(error.statusCode).json({ success: false, error: error })
        } else {
          res.status(400).json({ success: false, error: error })
        }
      }
    default:
      return res.status(400).json({ success: false })
  }
} 
