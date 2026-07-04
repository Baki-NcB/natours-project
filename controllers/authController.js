import catchAsync from './../utils/catchAsync.js';
import User from './../models/userModel.js';

const signUp = catchAsync(async (req, res) => {
  const newUser = await User.create(req.body);
  res.status(201).json({
    status: 'success',
    data: {
      user: newUser,
    },
  });
});

export { signUp };
