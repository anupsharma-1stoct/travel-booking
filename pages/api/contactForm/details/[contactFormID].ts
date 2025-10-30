import type { NextApiRequest, NextApiResponse } from 'next';
import { ContactForm } from '../../../../models/contactForm';
import dbConnect from '../../../../utils/mongodb';
import { ObjectId } from "mongodb";
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';

const contactFormInfo = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { contactFormID }: any = req.query;
  if (ObjectId.isValid(contactFormID)) {
    switch (method) {
      case 'GET':
        try {
          let contactForm_id = new ObjectId(contactFormID);
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.CONTACTFORM.CAPABILITIES.VIEW
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const contactFormInfo = await ContactForm.find({ _id: contactForm_id, isDeleted: false });
                if (contactFormInfo.length > 0) {
                  return res.status(200).json({ success: true, message: "contact details:- ", data: contactFormInfo });
                } else {
                  return res.status(400).json({ success: false, message: `contact with id '${contactForm_id}' not Found!` });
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
        return res.status(500).json({ success: false, message: "Wrong request method!" });
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid contact form id" })
  }
}
export default contactFormInfo