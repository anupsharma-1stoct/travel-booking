import type { NextApiRequest, NextApiResponse } from 'next';
import { ContactForm } from '../../../../models/contactForm';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';
import contactEntrySchema from '../../../../schema/contactEntrySchema';

const contactFormUpdate = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { firstName, lastName, email, mobile, message } = req.body;
  const { contactFormID }: any = req.query;
  if (ObjectId.isValid(contactFormID)) {
    const validationErrorPost: any = contactEntrySchema.validate(req.body, {
      abortEarly: false
    });
    if (validationErrorPost.error) {
      return res.status(400).json({ success: false, message: validationErrorPost.error })
    } else {
      const { method } = req;
      if (method === "PUT") {
        try {
          let contactForm_id = new ObjectId(contactFormID);
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.CONTACTFORM.CAPABILITIES.EDIT
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const contactFormExists = await ContactForm.findOne({ _id: contactForm_id, isDeleted: false });
                if (!contactFormExists) {
                  return res.status(200).json({ success: false, message: `ExtraCharges with id '${contactForm_id}' doesn't exist!` });
                } else {
                  let contactForm = await ContactForm.updateOne({ _id: contactForm_id }, { $set: { firstName: firstName, lastName: lastName, email: email, mobile: mobile, message: message } });
                  if (contactForm.acknowledged == true && contactForm.modifiedCount == 1 && contactForm.matchedCount == 1) {
                    return res.status(200).json({ success: true, message: `ContactForm with id '${contactForm_id}' is updated successfully!`, data: contactForm });
                  } else if (contactForm.acknowledged == true && contactForm.modifiedCount == 0 && contactForm.matchedCount == 1) {
                    return res.status(400).json({ success: false, message: `No changes are made to the ContactForm with id '${contactForm_id}'`, data: contactForm });
                  } else {
                    return res.status(400).json({ success: false, message: `ContactForm with id '${contactForm_id}' doesn't exist!` });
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
        return res.status(500).json({ success: false, message: "Wrong request method!" });
      }
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid contact form id" })
  }
}
export default contactFormUpdate