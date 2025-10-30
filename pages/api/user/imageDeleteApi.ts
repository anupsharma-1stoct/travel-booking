import { NextApiRequest, NextApiResponse } from "next";
import UserModel from "../../../models/user.model";
import dbConnect from "../../../utils/mongodb";
import { authUser } from "../middleware/authUser";
import cloudinaryDelete from '../imageServices/cloudinaryDelete';
import { Trips } from "../../../models/trips";
import cloudinaryUploadImageDetails from "../imageServices/getImageDetailsFromPublicId";
import imageDeleteSchema from "../../../schema/imageDeleteSchema";

export default async function imageDelete(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const validationError: any = imageDeleteSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    await dbConnect()
    switch (method) {
      case 'POST':
        try {
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            try {
              if (req.body.type === 'User') {
                const userDetails = await UserModel.findOne({ _id: req.headers.userId }).lean()
                if (userDetails) {
                  for (const obj of req.body.selectedImagesPublicId) {
                    if (userDetails.imagePublicId.includes(obj)) {
                      const getImageDetails = await cloudinaryUploadImageDetails(obj)
                      const checkPublicKeyInPath = userDetails.imagePath.includes(getImageDetails.url)
                      if (checkPublicKeyInPath) {
                        cloudinaryDelete(obj);
                        await UserModel.updateOne(
                          { _id: req.headers.userId }, { $pull: { imagePublicId: obj, imagePath: getImageDetails.url } },
                          {
                            $set: {
                              imagePath: '',
                              imagePublicId: ''
                            }
                          }
                        )
                      } else {
                        return res.status(400).json({ message: 'Image path not matched' });
                      }
                    } else {
                      return res.status(400).json({ message: 'Image public id not matched' });
                    }
                  }
                } else {
                  return res.status(400).json({ message: 'User not found' });
                }
              } else if (req.body.type === 'Trip') {
                if (req.body.tripId) {
                  let tripExists = await Trips.findOne({ _id: req.body.tripId, isDeleted: false });
                  if (tripExists) {
                    for (const obj of req.body.selectedImagesPublicId) {
                      if (tripExists.imagePublicId.includes(obj)) {
                        const getImageDetails = await cloudinaryUploadImageDetails(obj)
                        const checkPublicKeyInPath = tripExists.imagePath.includes(getImageDetails.url)
                        if (checkPublicKeyInPath) {
                          cloudinaryDelete(obj);
                          await Trips.updateOne(
                            { _id: req.body.tripId }, { $pull: { imagePublicId: obj, imagePath: getImageDetails.url } },
                            {
                              $set: {
                                imagePath: '',
                                imagePublicId: ''
                              }
                            }
                          )
                        } else {
                          return res.status(400).json({ message: 'Image path not matched' });
                        }
                      } else {
                        return res.status(400).json({ message: 'Image public id not matched' });
                      }
                    }
                  } else {
                    return res.status(400).json({ message: 'Trip does not exist' });
                  }
                } else {
                  return res.status(400).json({ success: false, message: 'Please provide trip id' })
                }
              } else {
                return res.status(400).json({ success: false, message: 'Please provide correct type name' })
              }
              return res.status(200).json({
                message: 'image deleted successfully!'
              });
            } catch (error) {
              return res.status(400).json({ success: false, message: error })
            }
          } else {
            return res.status(400).json({ success: false, message: authUserDetails.message })
          }
        } catch (error: any) {
          if (error.statusCode) {
            res.status(error.statusCode).json({ success: false, error: error })
          } else {
            res.status(400).json({ success: false, error: error })
          }
        }
      default:
        return res.status(400).json({ success: false })
    }
  }
}