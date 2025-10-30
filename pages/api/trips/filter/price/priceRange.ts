import { NextApiRequest, NextApiResponse } from 'next';
import { Trips } from '../../../../../models/trips';
import dbConnect from '../../../../../utils/mongodb';
import { PriviledgeList } from '../../../const/priviledges';
import userCapabilitiesAccess from '../../../decorator/userCapabilitiesAccess';
import userRoleAccess from '../../../decorator/userRoleAccess';
import { authUser } from '../../../middleware/authUser';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  let { minPrice, maxPrice } = req.body;

  switch (method) {
    case 'POST':
      try {
        const authUserDetails = await authUser(req);
        if (authUserDetails.status === true) {
          const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER', 'USER'], req.headers.userId)
          if (roleDetails.status) {
            const capabilities: any = PriviledgeList.TRIPS.CAPABILITIES.CREATE
            const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
            if (userCapabilities.status === true) {
              let allTrips;
              if (minPrice && (maxPrice === undefined || maxPrice === "")) {
                allTrips = await Trips.find({ price: { $gte: minPrice }, isDeleted: false }).sort({ price: 1 });
                if (allTrips.length > 0) {
                  return res.status(200).json({ success: true, totalRecords: allTrips.length, message: `List of trips at minimun price '${minPrice}':- `, allTrips: allTrips })
                } else {
                  return res.status(200).json({ success: false, message: "Found nothing!" });
                }
              }
              else if ((minPrice === undefined || minPrice === "") && maxPrice) {
                allTrips = await Trips.find({ price: { $lte: maxPrice }, isDeleted: false }).sort({ price: 1 });
                if (allTrips.length > 0) {
                  return res.status(200).json({ success: true, totalRecords: allTrips.length, message: `List of trips at 'maximum ${maxPrice}' :- `, allTrips: allTrips })
                } else {
                  return res.status(200).json({ success: false, message: "Found nothing!" });
                }
              }
              else {
                if (maxPrice >= minPrice) {
                  allTrips = await Trips.find({ price: { $gte: minPrice, $lte: maxPrice }, isDeleted: false }).sort({ price: 1 });
                  if (allTrips.length > 0) {
                    return res.status(200).json({ success: true, totalRecords: allTrips.length, message: `List of trips from '${minPrice}' to '${maxPrice}' :- `, allTrips: allTrips })
                  } else {
                    return res.status(200).json({ success: false, message: "Found nothing!" });
                  }
                } else {
                  return res.status(400).json({ success: false, message: "Wrong price input!" });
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