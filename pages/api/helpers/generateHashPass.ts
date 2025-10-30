import crypto from 'crypto';
import generator from 'generate-password';
export function generateSalt() {
  const rounds = 16;
  return crypto
    .randomBytes(Math.ceil(rounds / 2))
    .toString('hex')
    .slice(0, rounds);
}

export function generateHash(textVal: string) {
  const salt = generateSalt();
  const hash = crypto
    .createHmac('sha512', salt)
    .update(textVal ?? generator.generate({ length: 24, numbers: true }))
    .digest('hex');
  return { hash, salt };
}