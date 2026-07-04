import Tour from './../models/tourModel.js';
import APIFeatures from './../utils/apiFeaturs.js';
import catchAsync from './../utils/catchAsync.js';
import AppError from './../utils/appError.js';

const aliasTours = (req, res, next) => {
  req.query.limit = 5;
  req.query.sort = 'price,ratingsAvrage';
  req.query.fields = 'name,price,ratingsAverage,duration,difficulty';
  next();
};

const getAllTours = catchAsync(async (req, res, next) => {
  // EXECUTE QUERY

  const features = new APIFeatures(Tour.find(), req.query)
    .filter()
    .sort()
    .limitFields()
    .paginate();
  const tours = await features.query;

  // SEND RESPONSE

  res.status(200).send({
    status: 'success',
    results: tours.length,
    data: {
      tours,
    },
  });
});

const getTour = catchAsync(async (req, res, next) => {
  const tour = await Tour.findById(req.params.id);
  // Tour.find({_id : req.params.id});

  // Sending an 404 error to the global error handler (errorController.js);
  if (!tour)
    return next(
      new AppError(`There is no tour with this Id ${(req, params.id)}`, 404)
    );

  res.status(200).send({
    status: 'success',
    data: {
      tour,
    },
  });
});

const createTour = catchAsync(async (req, res, next) => {
  const newTour = await Tour.create(req.body);
  res.status(201).json({
    status: 'success',
    data: {
      tour: newTour,
    },
  });
});

const updateTour = catchAsync(async (req, res, next) => {
  const tour = await Tour.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: 'after',
    runValidators: true,
  });

  // Sending an 404 error to the global error handler (errorController.js);
  if (!tour)
    return next(
      new AppError(`There is no tour with this Id ${(req, params.id)}`, 404)
    );

  res.status(202).json({
    status: 'success',
    data: {
      tour,
    },
  });
});

const deleteTour = catchAsync(async (req, res, next) => {
  const tour = await Tour.findByIdAndDelete(req.params.id);

  // Sending an 404 error to the global error handler (errorController.js);
  if (!tour)
    return next(
      new AppError(`There is no tour with this Id ${(req, params.id)}`, 404)
    );

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

const getTourStats = catchAsync(async (req, res, next) => {
  const stats = await Tour.aggregate([
    {
      $match: { ratingsAverage: { $gte: 4.5 } },
    },
    {
      $group: {
        _id: { $toUpper: '$difficulty' },
        numTours: { $sum: 1 },
        numRatings: { $sum: '$ratingsQuantity' },
        avgRating: { $avg: '$ratingsAverage' },
        avgPrice: { $avg: '$price' },
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' },
      },
    },
    {
      $sort: {
        avgPrice: 1,
      },
    },
    // {
    //   $match: {
    //     _id: { $ne: 'EASY' },
    //   },
    // },
  ]);
  res.status(200).json({
    status: 'success',
    data: {
      stats,
    },
  });
});

const getMonthPlan = catchAsync(async (req, res, next) => {
  const year = req.params.year * 1;

  const plan = await Tour.aggregate([
    { $unwind: '$startDates' },
    {
      $match: {
        startDates: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`),
        },
      },
    },
    {
      $group: {
        _id: { $month: '$startDates' },
        numTourStarts: { $sum: 1 },
        tours: { $push: '$name' },
      },
    },

    {
      $addFields: {
        month: '$_id',
      },
    },
    {
      $project: { _id: 0 },
    },
    { $limit: 12 },
    {
      $sort: { numTourStarts: -1 },
    },
  ]);
  res.status(200).json({
    status: 'success',
    results: plan.length,
    data: {
      plan,
    },
  });
});
export {
  getAllTours,
  getTour,
  updateTour,
  createTour,
  deleteTour,
  aliasTours,
  getTourStats,
  getMonthPlan,
};
