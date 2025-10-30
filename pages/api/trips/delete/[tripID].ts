import type { NextApiRequest, NextApiResponse } from 'next';
import { Trips } from '../../../../models/trips';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import moment from "moment";
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';

const tripDelete = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { tripID }: any = req.query;
  const { method } = req;
  if (ObjectId.isValid(tripID)) {
    let trip_id = new ObjectId(tripID);
    if (method === "DELETE") {
      try {
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const roleDetails = await userRoleAccess(['SUPER_ADMIN'], req.headers.userId)
          if (roleDetails.status) {
            const capabilities: any = PriviledgeList.TRIPS.CAPABILITIES.DELETE
            const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
            if (userCapabilities.status === true) {
              let tripDeleted = await Trips.findOneAndUpdate({ _id: trip_id, isDeleted: false }, { isDeleted: true, deletedAt: new Date(moment().format("MM/DD/YYYY hh:mm:ss")).getTime() }, { new: true });
              if (tripDeleted) {
                return res.status(200).json({ success: true, message: `Trip with id '${trip_id}' is deleted successfully!`, data: tripDeleted });
              } else {
                return res.status(400).json({ success: false, message: `Trip with id '${trip_id}' doesn't exist!` });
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
    }
    else {
      return res.status(400).json({ success: false, message: "Wrong request method!" });
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid trip id" })
  }
}
export default tripDelete