import type { NextApiRequest, NextApiResponse } from 'next';
import { TourType } from '../../models/tourType';
import { TravelStyles } from '../../models/travelStyles';
import { Facilities } from '../../models/facilities';
import { ContactForm } from '../../models/contactForm';
import Offer from '../../models/offers.model';
import OfferType from '../../models/offersType.model';
import { ExtraCharges } from '../../models/extraCharges';
import { Trips } from '../../models/trips';
import { Bookings } from '../../models/bookings';
import getAllUserDetails from './user/getAllUsersList';
import dbConnect from '../../utils/mongodb';
import { authUser } from './middleware/authUser';
import userRoleAccess from './decorator/userRoleAccess';
import { PriviledgeList } from './const/priviledges';
import userCapabilitiesAccess from './decorator/userCapabilitiesAccess';

const paginations = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { listRoutePagination }: any = req.query;

  const collectionName = listRoutePagination[0];
  const list = listRoutePagination[1];

  let page: number;
  if (listRoutePagination[2] === undefined) {
    page = 1;
  }
  else if (isNaN(listRoutePagination[2]) || listRoutePagination[2].indexOf('.') >= 0 || parseInt(listRoutePagination[2]) == 0) {
    return res.status(400).json({ success: false, message: "Invalid page value!" });
  }
  else {
    page = parseInt(listRoutePagination[2]);
  }

  const route = collectionName + '/' + list;

  switch (method) {
    case 'GET':
      try {
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          let capabilities, userRoleDetails, Collection;
          if (route === 'tourType/list') {
            capabilities = PriviledgeList.TOURTYPES.CAPABILITIES.VIEW
            userRoleDetails = ['SUPER_ADMIN', 'MANAGER', 'USER']
            Collection = TourType;
          } else if (route === 'travelStyle/list') {
            capabilities = PriviledgeList.TRAVELSTYLES.CAPABILITIES.VIEW
            userRoleDetails = ['SUPER_ADMIN', 'MANAGER', 'USER']
            Collection = TravelStyles;
          } else if (route === 'facility/list') {
            capabilities = PriviledgeList.FACILITIES.CAPABILITIES.VIEW
            userRoleDetails = ['SUPER_ADMIN', 'MANAGER', 'USER']
            Collection = Facilities;
          } else if (route === 'contactForm/list') {
            capabilities = PriviledgeList.CONTACTFORM.CAPABILITIES.VIEW
            userRoleDetails = ['SUPER_ADMIN', 'MANAGER']
            Collection = ContactForm;
          } else if (route === 'offer/list') {
            capabilities = PriviledgeList.OFFERS.CAPABILITIES.VIEW
            userRoleDetails = ['SUPER_ADMIN', 'MANAGER', 'USER']
            Collection = Offer;
          } else if (route === 'offerType/list') {
            capabilities = PriviledgeList.OFFERSTYPE.CAPABILITIES.VIEW
            userRoleDetails = ['SUPER_ADMIN', 'MANAGER', 'USER']
            Collection = OfferType;
          } else if (route === 'extraCharge/list') {
            capabilities = PriviledgeList.EXTRACHARGES.CAPABILITIES.VIEW
            userRoleDetails = ['SUPER_ADMIN', 'MANAGER', 'USER']
            Collection = ExtraCharges;
          } else if (route === 'trip/list') {
            capabilities = PriviledgeList.TRIPS.CAPABILITIES.VIEW
            userRoleDetails = ['SUPER_ADMIN', 'MANAGER', 'USER']
            Collection = Trips;
          } else if (route === 'booking/list') {
            capabilities = PriviledgeList.BOOKINGS.CAPABILITIES.VIEW
            userRoleDetails = ['SUPER_ADMIN', 'MANAGER', 'USER']
            Collection = Bookings;
          } else if (route === 'user/getAllUsers') {
            capabilities = PriviledgeList.USER.CAPABILITIES.VIEW
            userRoleDetails = ['SUPER_ADMIN']
            return getAllUserDetails(req, res, page);
          } else {
            return res.status(400).json({ success: false, message: "Invalid API call!" });
          }
          const roleDetails = await userRoleAccess(userRoleDetails, req.headers.userId)
          if (roleDetails.status) {
            const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
            if (userCapabilities.status === true) {

              const limit: number = 2;

              const documentList = await Collection.find({ isDeleted: false }).lean();
              if (documentList.length <= 0) {
                return res.status(200).json({ success: false, message: "List is empty!" });
              }

              const documentsPerPage = await Collection.find({ isDeleted: false }).limit(limit * 1)
                .skip((page - 1) * limit)
                .exec();

              if (documentsPerPage.length > 0) {
                return res.status(200).json({ success: true, totalPages: Math.ceil(documentList.length / limit), currentPage: page, data: documentsPerPage })
              } else {
                return res.status(400).json({ success: false, message: "Invalid page!" });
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
export default paginations