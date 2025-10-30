import { NextApiRequest, NextApiResponse } from "next";
import { Bookings } from "../../../models/bookings";
import UserModel from "../../../models/user.model";
import bookingStatusUpdateSchema from "../../../schema/bookingUpdateStatus";
import dbConnect from "../../../utils/mongodb";
import { PriviledgeList } from "../const/priviledges";
import userCapabilitiesAccess from "../decorator/userCapabilitiesAccess";
import userRoleAccess from "../decorator/userRoleAccess";
import mailSendingViaSendGrid from "../helpers/mailSendingViaSendGrid";
import { authUser } from "../middleware/authUser";

export default async function updateBookingStatus(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { bookingId, bookingStatus } = req.body
  const validationError: any = bookingStatusUpdateSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    switch (method) {
      case 'POST':
        try {
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.BOOKINGS.CAPABILITIES.STATUSUPDATE
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const filter = { _id: bookingId };
                const update = { status: bookingStatus };
                const bookingUpdateStatusDetails = await Bookings.findOneAndUpdate(filter, update);
                if (bookingUpdateStatusDetails) {
                  const userDetailsByBookingId = await Bookings.findOne(filter).lean()
                  if (userDetailsByBookingId) {
                    const userDetails = await UserModel.findOne(userDetailsByBookingId.user_id).lean()
                    const userMailSendStatus: any = mailSendingViaSendGrid(userDetails.email, bookingStatus, "userBookingConfirmedOrCancelled")
                    if (userMailSendStatus.status === false) {
                      return res.status(400).json({ success: false, data: userMailSendStatus.message })
                    } else {
                      return res.status(200).json({ success: true, message: "Successfully update booking status" })
                    }
                  } else {
                    return res.status(400).json({ success: true, message: "This booking id does not exist" })
                  }
                } else {
                  return res.status(400).json({ success: false, data: "Error in update booking status" })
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
        return res.status(400).json({ success: false, message: "Wrong request method!" });
    }
  }
}