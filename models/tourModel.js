import mongoose from 'mongoose';
import slugify from 'slugify';
import validator from 'validator';

const tourSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'A tour must have a name'],
      unique: true,
      trim: true,
      minlength: [10, 'A tour name must have at least 10 characters.'],
      maxlength: [50, 'A tour name must have no more than 50 characters.'],
      // validate: [validator.isAlpha, 'A tour name must contain only characters'],
    },
    slug: String,
    duration: {
      type: Number,
      required: [true, 'A tour must have a duration.'],
    },
    maxGroupSize: {
      type: Number,
      required: [true, 'A tour must have a group size.'],
    },
    difficulty: {
      type: String,
      required: [true, 'A tour must have a difficulty.'],
      enum: {
        values: ['easy', 'medium', 'difficult'],
        message: 'A tour can be only easy, medium, or difficult.',
      },
    },
    ratingsAverage: {
      type: Number,
      default: 4.5,
      min: [1, 'A tour must be rated between 1 and 5.'],
      max: [5, 'A tour must be rated between 1 and 5.'],
    },
    discountPrice: {
      type: Number,
      validate: {
        validator: function (val) {
          return this.price > val;
        },
        message:
          'A discount price ({VALUE}) must be lower than the regular price.',
      },
    },
    ratingsQuantity: {
      type: Number,
      default: 0,
    },
    price: {
      type: Number,
      required: [true, 'A tour must have a price.'],
    },

    summary: {
      type: String,
      trim: true,
      required: [true, 'A tour must have a description.'],
    },
    description: {
      type: String,
      trim: true,
    },
    imageCover: {
      type: String,
      required: [true, 'A tour must have a cover image.'],
    },
    images: [String],
    createdAt: {
      type: Date,
      default: Date.now(),
      select: false,
    },
    startDates: [Date],
    secreteTour: {
      type: Boolean,
      default: false,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

tourSchema.virtual('durationWeeks').get(function () {
  return this.duration / 7;
});

// DOCUMENT MIDDLEWARE: runs before .save() and .create(), but not .inseartMany();
tourSchema.pre('save', function () {
  this.slug = slugify(this.name, { lower: true });
});

tourSchema.pre('save', function () {
  console.log('Saving...');
});

tourSchema.post('save', function () {
  console.log('This Happened after Saving the document.');
});

// QUERY MIDDLEWARE:runs with query methodes shuch as find(),
tourSchema.pre(/^find/, function () {
  this.find({ secreteTour: { $ne: true } });
});

// AGGRIGATION MIDDLEWARE: this is used to add a stage in all aggregations like a $match.
tourSchema.pre('aggregate', function () {
  // console.log(this.pipeline) // the aggregation object.
  this.pipeline().unshift({ $match: { secreteTour: { $ne: true } } });
});

const Tour = mongoose.model('Tour', tourSchema);

export default Tour;
