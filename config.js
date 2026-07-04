// this file is responsible for accessing the env variables before importing the app.js file.

import dotenv from 'dotenv';
export default dotenv.config({ path: './config.env' });
