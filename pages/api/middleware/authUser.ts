import jwt from "jsonwebtoken";
import { NextApiRequest } from "next";
const secret: any = process.env.SECRET
export async function authUser(req: NextApiRequest) {
  let data: any = {}
  try {
    if (req.headers.authorization) {
      const authValue = req.headers.authorization;
      const token = authValue.replace('Bearer ', '');
      const decoded: any = jwt.verify(token, secret);
      if (decoded) {
        req.headers.userId = decoded.userId;
        data.status = true,
          data.message = "Success"
      }
    } else {
      data.status = false,
        data.message = "Authorization token not provided"
    }
  } catch (error: any) {
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      data.status = false,
        data.statusCode = 401,
        data.message = 'Invalid token.Your token is expired'
    } else {
      data.status = false,
        data.message = error
    }
  }
  return data
}
