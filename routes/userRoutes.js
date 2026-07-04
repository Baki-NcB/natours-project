import express from 'express';
import {
  getAllUsers,
  getUser,
  updateUser,
  createUser,
  deleteUser,
} from '../controllers/userController.js';
import { signUp } from './../controllers/authController.js';
const router = express.Router();

router.post('/signup', signUp);

router.route('/').get(getAllUsers).post(createUser);
router.route('/:id').get(getUser).patch(updateUser).delete(deleteUser);

export default router;
