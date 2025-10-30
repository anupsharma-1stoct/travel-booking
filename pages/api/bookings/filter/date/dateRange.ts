import { NextApiRequest, NextApiResponse } from 'next';
import { Bookings } from '../../../../../models/bookings';
import dbConnect from '../../../../../utils/mongodb';
import { PriviledgeList } from '../../../const/priviledges';
import userCapabilitiesAccess from '../../../decorator/userCapabilitiesAccess';
import userRoleAccess from '../../../decorator/userRoleAccess';
import { authUser } from '../../../middleware/authUser';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { fromDate, toDate }: any = req.body;

  switch (method) {
    case 'POST':
      try {
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER', 'USER'], req.headers.userId)
          if (roleDetails.status) {
            const capabilities: any = PriviledgeList.BOOKINGS.CAPABILITIES.VIEW
            const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
            if (userCapabilities.status === true) {
              let bookingsByDateRange;
              if (fromDate && (toDate === undefined || toDate === "")) {
                bookingsByDateRange = await Bookings.find({ createdAt: { $gte: fromDate } }).sort({ createdAt: 1 });
                if (bookingsByDateRange.length > 0) {
                  return res.status(200).json({ success: true, totalRecords: bookingsByDateRange.length, message: `List of bookings from date '${fromDate}':- `, bookingsByDateRange: bookingsByDateRange });
                } else {
                  return res.status(200).json({ success: false, message: "Found nothing!" });
                }
              } else if ((fromDate === undefined || fromDate === "") && toDate) {
                bookingsByDateRange = await Bookings.find({ createdAt: { $lte: toDate } }).sort({ createdAt: 1 });
                if (bookingsByDateRange.length > 0) {
                  return res.status(200).json({ success: true, totalRecords: bookingsByDateRange.length, message: `List of bookings till date '${toDate}':- `, bookingsByDateRange: bookingsByDateRange })
                } else {
                  return res.status(200).json({ success: false, message: "Found nothing!" });
                }
              } else {
                const fromDate_milliseconds = new Date(fromDate).getTime();
                const toDate_milliseconds = new Date(toDate).getTime();

                const dayMilliseconds = (1000 * 3600 * 24);
                const difference_In_Time = (toDate_milliseconds - fromDate_milliseconds) / dayMilliseconds;

                if (difference_In_Time >= 0) {
                  bookingsByDateRange = await Bookings.find({ createdAt: { $gte: fromDate, $lte: toDate } }).sort({ createdAt: 1 });
                  if (bookingsByDateRange.length > 0) {
                    return res.status(200).json({ success: true, totalRecords: bookingsByDateRange.length, message: `List of bookings from '${fromDate}' to '${toDate}' :- `, bookingsByDateRange: bookingsByDateRange })
                  } else {
                    return res.status(200).json({ success: false, message: "Found nothing!" });
                  }
                } else {
                  return res.status(400).json({ success: false, message: "Wrong date input!" });
                }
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