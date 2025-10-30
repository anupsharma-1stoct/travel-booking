import type { NextApiRequest, NextApiResponse } from 'next';
import { Bookings } from '../../../models/bookings';
import { ExtraCharges } from '../../../models/extraCharges';
import { Trips } from '../../../models/trips';
import dbConnect from '../../../utils/mongodb';
import { ObjectId } from 'mongodb';
import { authUser } from '../middleware/authUser';
import userRoleAccess from '../decorator/userRoleAccess';
import userCapabilitiesAccess from '../decorator/userCapabilitiesAccess';
import { PriviledgeList } from '../const/priviledges';
import bookingEntrySchema from '../../../schema/bookingEntrySchema';
import mailSendingViaSendGrid from '../helpers/mailSendingViaSendGrid';
import AppConfigModel from '../../../models/app.config.model';
import UserModel from '../../../models/user.model';

const bookingEntry = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { tripId, extraChargesSlug, adults, childs, special_notes } = req.body;
  if (ObjectId.isValid(tripId)) {
    const validationError: any = bookingEntrySchema.validate(req.body, {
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
              const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER', 'USER'], req.headers.userId)
              if (roleDetails.status) {
                const capabilities: any = PriviledgeList.BOOKINGS.CAPABILITIES.CREATE
                const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
                if (userCapabilities.status === true) {
                  const trip = await Trips.findOne({ _id: tripId, isDeleted: false }).lean();
                  if (!trip) {
                    return res.status(400).json({ success: false, message: `Invalid trip id: '${tripId}'!` });
                  }

                  const extraChargesSlugExists = await ExtraCharges.findOne({ extra_charges_slug: extraChargesSlug, isDeleted: false });
                  if (!extraChargesSlugExists) {
                    return res.status(400).json({ success: false, message: `Slug '${extraChargesSlug}' doesn't exists!` });
                  }

                  const userDetails = await UserModel.findOne({ _id: req.headers.userId }).lean();
                  if (!userDetails) {
                    return res.status(400).json({ success: false, message: `Invalid user id: '${tripId}'!` });
                  }

                  const booking = new Bookings({
                    trip_id: tripId,
                    user_id: req.headers.userId,
                    book_extra_charges_id: extraChargesSlug,
                    adults: adults,
                    childs: childs,
                    totalPrice: (adults + childs) * trip.price,
                    special_notes: special_notes
                  });

                  const booked = await booking.save();
                  if (booked._id) {
                    const appConfigDetails = await AppConfigModel.findOne({ type: 'booking' }).lean();
                    console.log(appConfigDetails);

                    const link: any = `${process.env.BOOKING_FRONT_URL}/booking_details/${booked._id}`;
                    console.log(link);
                    const adminMailSendStatus: any = mailSendingViaSendGrid(appConfigDetails.AdminEmailId, link, "AdminBooking")
                    const userMailSendStatus: any = mailSendingViaSendGrid(userDetails.email, null, "userBooking")
                    if (adminMailSendStatus.status === false) {
                      return res.status(400).json({ success: false, data: adminMailSendStatus.message })
                    } else if (userMailSendStatus.status === false) {
                      return res.status(400).json({ success: false, data: userMailSendStatus.message })
                    } else {
                      return res.status(200).json({ success: true, data: booked });
                    }
                  } else {
                    return res.status(400).json({ success: false, data: booked.message })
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
              if (error.code === 11000) {
                return res.status(400).json({ success: false, error: `${Object.keys(error.keyPattern)} already exists.please give different ${Object.keys(error.keyPattern)}` })
              } else {
                return res.status(400).json({ success: false, error: error })
              }
            }
          }
        default:
          return res.status(400).json({ success: false, message: "Wrong request method!" });
      }
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid trip id" })
  }
}
export default bookingEntry