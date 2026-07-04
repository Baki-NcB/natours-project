import AppError from './../utils/appError.js';

function sendErrorDev(err, res) {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    stack: err.stack,
    message: err.message,
  });
}
function sendErrorProd(err, res) {
  // Operationl Error: Trusted so send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
    // Programming errors or other unknown errors, Don't leak error detais
  } else {
    // Log the Error;
    // console.error(err);
    // Send a small response;
    res.status(500).json({
      status: 'error',
      message: 'Something went wrong',
    });
  }
}

function handleCastErrorDb(err) {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new AppError(message, 400);
}

function handleDuplicateFieldsDb(err) {
  const value = Object.values(err.keyValue)[0];
  const message = `Duplicate field value: "${value}". Please use another value`;

  return new AppError(message, 400);
}

function handleValidtionErrorDb(err) {
  const errors = Object.values(err.errors).map((el) => el.message);
  const message = `Invalid input data. ${errors.join(' ')} `;

  return new AppError(message, 400);
}

export default function (err, req, res, next) {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else if (process.env.NODE_ENV === 'production') {
    // We don't want to overwrite the param object so we create a new one;
    let error = err;
    if (error.name === 'CastError') error = handleCastErrorDb(error);
    if (error.code === 11000) error = handleDuplicateFieldsDb(error);
    if (error.name === 'ValidationError') error = handleValidtionErrorDb(error);
    sendErrorProd(error, res);
  }
}
