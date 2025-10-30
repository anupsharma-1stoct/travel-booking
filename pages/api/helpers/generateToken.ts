import * as jwt from 'jsonwebtoken';
const secret: any = process.env.SECRET
const refreshSecret: any = process.env.REFRESH_SECRET
export default async function generateTokens(user: any) {
  const token = jwt.sign({ userId: user._id }, secret, {
    expiresIn: '2h',
  });
  const refresh_token = jwt.sign(
    { userId: user._id, refreshToken: true },
    refreshSecret,
    { expiresIn: '10d' }
  );
  return {
    token: token,
    refresh_token: refresh_token,
  };
}

