import type { NextApiRequest, NextApiResponse } from 'next';
import { TourType } from '../../../../models/tourType';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';
import tourTypeEntrySchema from '../../../../schema/tourTypeEntrySchema';

const tourTypeUpdate = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { tourTypeID }: any = req.query;
  if (ObjectId.isValid(tourTypeID)) {
    const { title } = req.body;
    const { method } = req;
    const validationErrorPost: any = tourTypeEntrySchema.validate(req.body, {
      abortEarly: false
    });
    if (validationErrorPost.error) {
      return res.status(400).json({ success: false, message: validationErrorPost.error })
    } else {
      const tourType_id = new ObjectId(tourTypeID);
      if (method === "PUT") {
        try {
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.TOURTYPES.CAPABILITIES.EDIT
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const tourTypeExists = await TourType.findOne({ _id: tourType_id, isDeleted: false });

                if (!tourTypeExists) {
                  return res.status(200).json({ success: false, message: `TourType with id '${tourType_id}' doesn't exist!` });
                } else {
                  let trip_tour_type_slug = '';
                  if (title) {
                    const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                    const uniqueSuffix = Math.round(Math.random() * 1E9);
                    trip_tour_type_slug = slug + '-' + uniqueSuffix;
                  }
                  const tourTypeUpdated = await TourType.updateOne({ _id: tourType_id, isDeleted: false }, { $set: { title, trip_tour_type_slug } });
                  if (tourTypeUpdated.acknowledged === true && tourTypeUpdated.modifiedCount === 1 && tourTypeUpdated.matchedCount === 1) {
                    return res.status(200).json({ success: true, message: `TourType with id '${tourType_id}' is updated successfully!`, data: tourTypeUpdated });
                  } else if (tourTypeUpdated.acknowledged === true && tourTypeUpdated.modifiedCount === 0 && tourTypeUpdated.matchedCount === 1) {
                    return res.status(400).json({ success: false, message: `No changes are made to the tourType with id '${tourType_id}'`, data: tourTypeUpdated });
                  }
                  else {
                    return res.status(400).json({ success: false, message: `TourType with id '${tourType_id}' doesn't exist!` });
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
      } else {
        return res.status(400).json({ success: false, message: "Wrong request method!" });
      }
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid tour type id" })
  }
}
export default tourTypeUpdate