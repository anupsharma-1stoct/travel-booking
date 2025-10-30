import type { NextApiRequest, NextApiResponse } from 'next';
import { ContactForm } from '../../../../models/contactForm';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import moment from "moment";
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';

const contactFormDelete = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { contactFormID }: any = req.query;
  if (ObjectId.isValid(contactFormID)) {
    const { method } = req;
    let contactForm_id = new ObjectId(contactFormID);
    if (method === "DELETE") {
      try {
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
          if (roleDetails.status) {
            const capabilities: any = PriviledgeList.CONTACTFORM.CAPABILITIES.DELETE
            const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
            if (userCapabilities.status === true) {
              let contactFormDeleted = await ContactForm.findOneAndUpdate({ _id: contactForm_id, isDeleted: false }, { isDeleted: true, deletedAt: new Date(moment().format("MM/DD/YYYY hh:mm:ss")).getTime() }, { new: true });
              if (contactFormDeleted) {
                return res.status(200).json({ success: true, message: `ContactForm with id '${contactForm_id}' is deleted successfully!`, data: contactFormDeleted });
              } else {
                return res.status(400).json({ success: false, message: `ContactForm with id '${contactForm_id}' doesn't exist!` });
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
    }
    else {
      return res.status(400).json({ success: false, message: "Wrong request method!" });
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid contact form id" })
  }
}
export default contactFormDelete