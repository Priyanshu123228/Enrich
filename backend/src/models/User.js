import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [60, 'Name cannot exceed 60 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
        'Please enter a valid email address'
      ],
      index: true
    },
    googleId: {
      type: String,
      sparse: true,
      index: true
    },
    authProvider: {
      type: String,
      enum: ['local', 'google', 'phone_guest'],
      default: 'local'
    },
    phone: {
      type: String,
      sparse: true,
      trim: true,
      index: true
    },
    password: {
      type: String,
      required: [
        function () {
          return !this.googleId;
        },
        'Password is required'
      ],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false
    },
    role: {
      type: String,
      enum: {
        values: ['customer', 'admin', 'staff'],
        message: '{VALUE} is not a valid user role'
      },
      default: 'customer',
      index: true
    },
    avatar: {
      public_id: {
        type: String,
        default: ''
      },
      url: {
        type: String,
        default: ''
      }
    },
    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Service'
      }
    ],
    status: {
      type: String,
      enum: {
        values: ['pending_verification', 'active', 'suspended'],
        message: '{VALUE} is not a valid account status'
      },
      default: 'active',
      index: true
    },
    isEmailVerified: {
      type: Boolean,
      default: true,
      index: true
    },
    isPhoneVerified: {
      type: Boolean,
      default: false,
      index: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    isVerified: {
      type: Boolean,
      default: true
    },
    passwordResetTokenHash: {
      type: String,
      select: false
    },
    passwordResetExpiresAt: {
      type: Date,
      select: false
    }
  },
  {
    timestamps: true
  }
);

// Pre-save hook: Hash password
userSchema.pre('save', async function () {
  if (!this.password || !this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password
userSchema.methods.isPasswordCorrect = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate JWT token
userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      id: this._id,
      role: this.role,
      email: this.email
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
};

export const User = mongoose.model('User', userSchema);
