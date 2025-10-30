import type { NextApiRequest, NextApiResponse } from 'next';
import { Trips } from '../../../../models/trips';
import { Facilities } from '../../../../models/facilities';
import { TourType } from '../../../../models/tourType';
import { TravelStyles } from '../../../../models/travelStyles';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';
import tripsEntrySchema from '../../../../schema/tripsEntrySchema';

const tripsUpdate = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { tripID }: any = req.query;
  if (ObjectId.isValid(tripID)) {
    const { title, description, trip_tour_type_id, price, trip_travel_styles_id, trip_facilities_id, country, state, city, geoLat, geoLong, start_date, end_date } = req.body;
    const { method } = req;
    const validationErrorPost: any = tripsEntrySchema.validate(req.body, {
      abortEarly: false
    });
    if (validationErrorPost.error) {
      return res.status(400).json({ success: false, message: validationErrorPost.error })
    } else {
      if (method === "PUT") {
        try {
          const trip_id = new ObjectId(tripID);
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.TRIPS.CAPABILITIES.EDIT
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                let tripExists = await Trips.findOne({ _id: trip_id, isDeleted: false });
                if (tripExists) {
                  let start_date_milliseconds = 0;
                  let end_date_milliseconds = 0;

                  start_date_milliseconds = new Date(start_date).getTime();
                  end_date_milliseconds = new Date(end_date).getTime();
                  const dayMilliseconds = (1000 * 3600 * 24);
                  const difference_In_Time = (end_date_milliseconds - start_date_milliseconds) / dayMilliseconds;

                  if (difference_In_Time > 0) {
                    const tourTypeExists = await TourType.findOne({ trip_tour_type_slug: trip_tour_type_id });
                    const travelStyleExists = await TravelStyles.findOne({ trip_travel_style_slug: trip_travel_styles_id });
                    const facilityExists = await Facilities.findOne({ trip_facilities_slug: trip_facilities_id });
                    if (!tourTypeExists) {
                      return res.status(400).json({ success: false, message: `Tourtype with slug '${trip_tour_type_id}' doesn't exists` });
                    } else if (!travelStyleExists) {
                      return res.status(400).json({ success: false, message: `TravelStyle ${trip_travel_styles_id} doesn't exists` });
                    } else if (!facilityExists) {
                      return res.status(400).json({ success: false, message: `Facility ${trip_facilities_id} doesn't exists` });
                    } else {
                      let tripUpdated = await Trips.updateOne({ _id: trip_id, isDeleted: false }, { $set: { title, description, trip_tour_type_id, price, trip_travel_styles_id, trip_facilities_id, country, state, city, geoLat, geoLong, start_date: start_date_milliseconds, end_date: end_date_milliseconds, duration: difference_In_Time } });
                      if (tripUpdated.acknowledged === true && tripUpdated.modifiedCount === 1 && tripUpdated.matchedCount === 1) {
                        return res.status(200).json({ success: true, message: `Trip with id '${trip_id}' is updated successfully!`, data: tripUpdated });
                      } else {
                        return res.status(400).json({ success: false, message: `Trip with id '${trip_id}' could not be updated!` });
                      }
                    }
                  } else {
                    return res.status(400).json({ success: false, message: "Invalid date selection!" });
                  }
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
      } else {
        return res.status(400).json({ success: false, message: "Wrong request method!" });
      }
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid trip id" })
  }
}
export default tripsUpdate