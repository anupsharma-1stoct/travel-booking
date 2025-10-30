import NextAuth, { Account, DefaultSession, User } from "next-auth"
import { JWT } from "next-auth/jwt"

declare module "next-auth" {
  interface Session {
    accessToken?: Account.access_token
  }
}


declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: Account.access_token
  }
}

export const thisIsAModule = true; // <-- definitely in a module

declare global {
  var _mongoClientPromise: any;
}