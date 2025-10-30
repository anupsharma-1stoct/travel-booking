import { NextApiRequest, NextApiResponse } from 'next';
import { Facilities } from '../../../models/facilities';
import facilityEntrySchema from '../../../schema/facilityEntrySchema';
import dbConnect from '../../../utils/mongodb';
import { PriviledgeList } from '../const/priviledges';
import userCapabilitiesAccess from '../decorator/userCapabilitiesAccess';
import userRoleAccess from '../decorator/userRoleAccess';
import { authUser } from '../middleware/authUser';

const facilityEntry = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const validationError: any = facilityEntrySchema.validate(req.body, {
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
              const capabilities: any = PriviledgeList.FACILITIES.CAPABILITIES.CREATE
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const { title } = req.body;
                let trip_facilities_slug = '';
                if (title) {
                  const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                  const uniqueSuffix = Math.round(Math.random() * 1E9);
                  trip_facilities_slug = slug + '-' + uniqueSuffix;
                }
                const newFacility = new Facilities({
                  title, trip_facilities_slug
                });
                const facilitiesAdded = await newFacility.save();
                return res.status(200).json({ success: true, data: facilitiesAdded })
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
}
export default facilityEntry