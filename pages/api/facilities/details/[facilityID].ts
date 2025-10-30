import type { NextApiRequest, NextApiResponse } from 'next';
import { Facilities } from '../../../../models/facilities';
import dbConnect from '../../../../utils/mongodb';
import { ObjectId } from "mongodb";
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';

const facilityDetails = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { facilityID }: any = req.query;
  if (ObjectId.isValid(facilityID)) {
    switch (method) {
      case 'GET':
        try {
          let facility_id = new ObjectId(facilityID);
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER', 'USER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.FACILITIES.CAPABILITIES.VIEW
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const facility = await Facilities.findOne({ _id: facility_id, isDeleted: false });
                if (facility !== null) {
                  return res.status(200).json({ success: true, message: "Facility details:- ", data: facility });
                } else {
                  return res.status(400).json({ success: false, message: `Facility with id '${facility_id}' doesn't exist!` });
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
        return res.status(500).json({ success: false, message: "Wrong request method!" });
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid facility id" })
  }
}
export default facilityDetails