import { NextApiRequest, NextApiResponse } from 'next';
import { Trips } from '../../../models/trips';
import { Facilities } from '../../../models/facilities';
import { TourType } from '../../../models/tourType';
import { TravelStyles } from '../../../models/travelStyles';
import dbConnect from '../../../utils/mongodb';
import { authUser } from '../middleware/authUser';
import userRoleAccess from '../decorator/userRoleAccess';
import { PriviledgeList } from '../const/priviledges';
import userCapabilitiesAccess from '../decorator/userCapabilitiesAccess';
import tripsEntrySchema from '../../../schema/tripsEntrySchema';

const tripEntry = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { title, description, trip_tour_type_id, price, trip_travel_styles_id, trip_facilities_id, country, state, city, geoLat, geoLong, start_date, end_date } = req.body;
  const validationError: any = tripsEntrySchema.validate(req.body, {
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
            console.log(req.headers.userId);

            const roleDetails = await userRoleAccess(['SUPER_ADMIN'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.TRIPS.CAPABILITIES.CREATE
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const tourTypeExists = await TourType.findOne({ trip_tour_type_slug: trip_tour_type_id });
                const travelStyleExists = await TravelStyles.findOne({ trip_travel_style_slug: trip_travel_styles_id });
                const facilityExists = await Facilities.findOne({ trip_facilities_slug: trip_facilities_id });
                if (tourTypeExists === null) {
                  return res.status(400).json({ success: false, message: `Tourtype with slug '${trip_tour_type_id}' doesn't exists` });
                } else if (travelStyleExists === null) {
                  return res.status(400).json({ success: false, message: `TravelStyle ${trip_travel_styles_id} doesn't exists` });
                } else if (facilityExists === null) {
                  return res.status(400).json({ success: false, message: `Facility ${trip_facilities_id} doesn't exists` });
                } else {
                  let start_date_milliseconds = 0;
                  let end_date_milliseconds = 0;

                  if (!start_date) {
                    return res.status(400).json({ success: false, message: "Trip 'Start-Date' is missing!" });
                  }

                  if (!end_date) {
                    return res.status(400).json({ success: false, message: "Trip 'End-Date' is missing!" });
                  }

                  start_date_milliseconds = new Date(start_date).getTime();
                  end_date_milliseconds = new Date(end_date).getTime();

                  const dayMilliseconds = (1000 * 3600 * 24);
                  const difference_In_Time = (end_date_milliseconds - start_date_milliseconds) / dayMilliseconds;
                  if (difference_In_Time > 0) {
                    const trips = new Trips({
                      title,
                      description,
                      price,
                      trip_tour_type_id,
                      trip_travel_styles_id,
                      trip_facilities_id,
                      country,
                      state,
                      city,
                      geoLat,
                      geoLong,
                      start_date: start_date_milliseconds,
                      end_date: end_date_milliseconds,
                      duration: difference_In_Time,
                      isDeleted: false
                    });
                    const tripAdded = await trips.save();
                    return res.status(200).json({ success: true, message: "Successfully added trips", newTrip: trips });
                  } else {
                    return res.status(400).json({ success: false, message: "Invalid date selection!" });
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
            if (error.hasOwnProperty('errors')) {
              return res.status(400).json({ success: false, error });
            }
            else {
              if (error.keyPattern.title == 1) {
                const tripExists = await Trips.find({ title: error.keyValue.title, isDeleted: false }, { title: 1, country: 1, state: 1, city: 1 });
                if (tripExists.length > 0) {
                  return res.status(400).json({ success: false, message: `Trip '${error.keyValue.title}' already exists. Please add a unique name!`, data: tripExists, error });
                } else {
                  const tripExists = await Trips.find({ title: error.keyValue.title, isDeleted: true }, { title: 1, country: 1, state: 1, city: 1 });
                  return res.status(400).json({ success: false, message: `Trip '${error.keyValue.title}' may exist in trash. Please remove it and try again!`, data: tripExists, error });
                }
              }
            }
          }
        }
      default:
        return res.status(400).json({ success: false, message: "Wrong request method!" });
    }
  }
}
export default tripEntry