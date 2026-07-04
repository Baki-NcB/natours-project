import config from './config.js'; // This is importent, dont DELETE it. It allows the env variables to be accessed before the app.js file is imported
import mongoose from 'mongoose';
import app from './app.js';

// Handling Uncaught Exeptions before we start the server so no requests are sent.
process.on('uncaughtException', (err) => {
  console.log('Error 💥', err.message, err.name);
  console.log('Shuting down ...');
  process.exit(1);
});

// 4) START SERVER.
const port = process.env.PORT || 8000;
const DB = process.env.DATABASE.replace(
  '<PASSWORD>',
  process.env.DATABASE_PASSWORD
);

try {
  const con = await mongoose.connect(DB);
  console.log('Database is connected successfully!');
} catch (err) {
  console.log('ERROR 🛑: ', err);
}

// Start the Server
const server = app.listen(port, () => {
  console.log(`App is running on port ${port}`);
});

// Handling Uncaught Promise Rejections, Gracfully.
process.on('unhandledRejection', (err) => {
  console.log('ERROR 💥 \nShuting down...');

  // Shut down the server after all the requests are done.
  server.close(() => {
    // We pass in "1" as a bad reason for exiting the process like errors. we pass "0" when we shut it down because it is done with the work
    process.exit(1);
  });
});
