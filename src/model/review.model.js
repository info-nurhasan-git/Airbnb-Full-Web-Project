const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({

  comment: {
    type: String,
    required: true
  },

  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },

  name: {
    type: String,
    required: true
  },

  image: {
    type: String,
    default: "https://i.pravatar.cc/150"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

});

const Review = mongoose.model("Review", reviewSchema);

module.exports = Review;