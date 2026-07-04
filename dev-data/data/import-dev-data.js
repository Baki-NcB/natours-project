import mongoose from 'mongoose';
import fs from 'fs';
import Tour from './../../models/tourModel.js';
import config from './../../config.js';

const DB = process.env.DATABASE.replace(
  '<PASSWORD>',
  process.env.DATABASE_PASSWORD
);
const tours = JSON.parse(
  fs.readFileSync(`${import.meta.dirname}/tours-simple.json`, 'utf-8')
);

const importData = async () => {
  try {
    await Tour.create(tours);
    console.log('Data imported successfully!');
  } catch (err) {
    console.log(err.message);
  } finally {
    process.exit();
  }
};

const deleteData = async () => {
  try {
    await Tour.deleteMany();
    console.log('Data deleted successfully!');
  } catch (err) {
    console.log(err.message);
  } finally {
    process.exit();
  }
};
if (process.argv[2] === '--import') importData();
if (process.argv[2] === '--delete') deleteData();
try {
  const con = await mongoose.connect(DB);
  console.log('Database is connected successfully!');
} catch (err) {
  console.log('ERROR 🛑: ', err.message);
}
