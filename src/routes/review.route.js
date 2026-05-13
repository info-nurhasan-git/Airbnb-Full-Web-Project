const express = require("express");
const Listing = require("../model/listing.model");
const Review = require("../model/review.model");
const mongoose = require("mongoose");
const router = express.Router({ mergeParams: true });

//review /listings/:id/reviews
router.post("/", async (req, res, next) => {

  let { id } = req.params;

  if (!id) {
    return res.status(400).send("Listing id is missing");
  }

  let listing;
  try {
    listing = await Listing.findById(id);
  } catch (err) {
    return res.status(400).send("Invalid listing id");
  }

  if (!listing) {
    return res.status(404).send("Listing not found");
  }

  let newReview = new Review(req.body.review);

  try {
    await newReview.save();
    listing.reviews.push(newReview);
    await listing.save();
    req.flash("success", "Review Added Successfully!");
    return res.redirect(`/listings/${id}`);
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors)
        .map((error) => error.message)
        .join(" ");
      req.flash("error", messages || "Review submission failed. Please complete all required fields.");
      return res.redirect(`/listings/${id}`);
    }
    return next(err);
  }

});

//review delete
router.delete("/:reviewId", async (req, res) => {

  let { id, reviewId } = req.params;

  if (!id || !reviewId) {
    return res.status(400).send("Missing listing id or review id");
  }

  if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(reviewId)) {
    return res.status(400).send("Invalid listing or review id");
  }

  // 1. remove from listing also
  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  req.flash("success", "Review Deleted Successfully!")
  res.redirect(`/listings/${id}`);
});


module.exports = router;


