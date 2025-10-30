import type { NextApiRequest, NextApiResponse } from 'next';
import { Trips } from '../../../../models/trips';
import dbConnect from '../../../../utils/mongodb';
import { ObjectId } from "mongodb";
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';

const tripView = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { tripID }: any = req.query;
  if (ObjectId.isValid(tripID)) {
    switch (method) {
      case 'GET':
        try {
          const trip_id = new ObjectId(tripID);
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER', 'USER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.TRIPS.CAPABILITIES.VIEW
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const trip = await Trips.find({ _id: trip_id, isDeleted: false });
                if (trip.length > 0) {
                  return res.status(200).json({ success: true, message: "Trip details:- ", data: trip });
                } else {
                  return res.status(400).json({ success: false, message: `Trip with id '${trip_id}' is not Found!` });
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
    return res.status(400).json({ success: false, message: "Invalid trip id" })
  }
}
export default tripView