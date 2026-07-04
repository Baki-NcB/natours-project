import mongoose from 'mongoose';
import validator from 'validator';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    unique: true,
    required: [true, 'Please enter a user name.'],
    minlength: [4, 'A user name must be between 4 and 20 characters.'],
    maxlength: [20, 'A user name must be between 4 and 20 characters.'],
  },
  email: {
    type: String,
    required: [true, 'Email address is required'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: (value) => validator.isEmail(value),
      message: `This is not a valid email address`,
    },
  },
  photo: {
    type: String,
    default: 'https://example.com', // Default image URL
  },
  password: {
    type: String,
    required: [true, 'A password is required'],
    minlength: [8, 'A password must be 8 characters or more.'],
    // select: true,
  },
  passwordConfirmation: {
    type: String,
    required: [true, 'A password confirmation is required'],
    // select: true,
  },
});

const User = mongoose.model('User', userSchema);

export default User;
