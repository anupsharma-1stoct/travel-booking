import { Mongoose } from 'mongoose';

/* eslint-disable no-var */

declare global {
  var mongoose: {
    Schema: any;
    promise: Promise<Mongoose> | null;
    conn: Mongoose | null;
  };
}