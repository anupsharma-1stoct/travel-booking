import { NextApiRequest, NextApiResponse } from 'next';
import { Bookings } from '../../../../models/bookings';
import { ExtraCharges } from '../../../../models/extraCharges';
import { ObjectId } from "mongodb";
import { Trips } from '../../../../models/trips';
import dbConnect from '../../../../utils/mongodb';
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';
import bookingEntrySchema from '../../../../schema/bookingEntrySchema';

const bookingUpdate = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { bookingID }: any = req.query;
  if (ObjectId.isValid(bookingID)) {
    const { tripId, extraChargesSlug, adults, childs, special_notes } = req.body;
    const validationErrorPost: any = bookingEntrySchema.validate(req.body, {
      abortEarly: false
    });
    if (validationErrorPost.error) {
      return res.status(400).json({ success: false, message: validationErrorPost.error })
    } else {
      const { method } = req;

      if (method === "PUT") {
        try {
          let booking_id = new ObjectId(bookingID);
          let trip_id = new ObjectId(tripId);
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER', 'USER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.BOOKINGS.CAPABILITIES.EDIT
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const bookingExists = await Bookings.findOne({ _id: booking_id, isDeleted: false });

                if (!bookingExists) {
                  return res.status(400).json({ success: false, message: `Booking with id '${booking_id}' doesn't exist!` });
                }

                const trip = await Trips.findOne({ _id: trip_id });
                if (!trip) {
                  return res.status(400).json({ success: false, message: `Invalid trip id: '${trip_id}'!` });
                }

                const extraChargesExists = await ExtraCharges.findOne({ extra_charges_slug: extraChargesSlug });
                if (!extraChargesExists) {
                  return res.status(400).json({ success: false, message: `Slug '${extraChargesSlug}' doesn't exists!` });
                }

                const bookingUpdated = await Bookings.updateOne({ _id: booking_id, isDeleted: false }, { $set: { trip: trip_id, book_extra_charges_id: extraChargesSlug, adults: adults, childs: childs, totalPrice: (adults + childs) * trip.price, special_notes: special_notes } });
                if (bookingUpdated.acknowledged == true && bookingUpdated.modifiedCount == 1 && bookingUpdated.matchedCount == 1) {
                  return res.status(200).json({ success: true, message: `Booking with id '${booking_id}' is updated successfully!`, upadedBooking: bookingUpdated });
                } else {
                  return res.status(400).json({ success: false, message: `Trip with id '${trip_id}' could not be updated!` });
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
      } else {
        return res.status(400).json({ success: false, message: "Wrong request method!" });
      }
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid booking id" })
  }
}
export default bookingUpdate