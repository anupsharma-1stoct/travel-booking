import { NextApiRequest, NextApiResponse } from 'next';
import { Bookings } from '../../../../models/bookings';
import dbConnect from '../../../../utils/mongodb';
import { ObjectId } from "mongodb";
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';

const bookingDetails = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { bookingID }: any = req.query;
  if (ObjectId.isValid(bookingID)) {
    switch (method) {
      case 'GET':
        try {
          let booking_id = new ObjectId(bookingID);
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER', 'USER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.BOOKINGS.CAPABILITIES.VIEW
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const booking = await Bookings.find({ _id: booking_id, isDeleted: false });
                if (booking.length > 0) {
                  return res.status(200).json({ success: true, message: "Booking details:- ", data: booking });
                } else {
                  return res.status(400).json({ success: false, message: `Booking with id '${booking_id} is not found!'` });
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
    return res.status(400).json({ success: false, message: "Invalid booking id" })
  }
}
export default bookingDetails