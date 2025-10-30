import { models, model, Schema } from 'mongoose';

const UserSchema: Schema = new Schema({
  fullName: {
    type: String,
    required: [true, 'This field is require'],
    unique: true,
    trim: true,
    maxLength: [40, "Name cannot be greater than 40 characters"]
  },
  email: {
    type: String,
    required: [true, 'This field is require'],
    unique: true,
    trim: true,
    maxLength: [40, "Name cannot be greater than 40 characters"]
  },
  passwordSalt: {
    type: String,
    // required: true,
  },
  passwordHash: {
    type: String,
    // required: true,
  },
  mobile: {
    type: Number,
    // required: 'This field is require'
  },
  city: {
    type: String
  },
  role: {
    type: String
  },
  forgetPassword: {
    type: String,
    default: "",
  },
  imagePath: {
    type: [String]
  },
  imagePublicId: {
    type: [String]
  },
  provider: {
    type: String
  },
  userVerified: {
    type: Boolean,
    default: false,
  },
  active: {
    type: Boolean,
    default: true,
  },
  emailVerifyOtp: {
    type: String,
  },
  twoFactorAuthOtp: {
    type: String,
  },
  twoFactorSignInStatus: {
    type: String,
    default: 'enable'
  },
  loginUniqueId: {
    type: String,
  },
  twoFactorSignInStatusUpdateOtp: {
    type: String
  },
  twoFactorSigninStatusUniqueId: {
    type: String
  }
},
  {
    timestamps: true,
    versionKey: false
  }
);

const UserModel = models['User'] || model('User', UserSchema);

export default UserModel


