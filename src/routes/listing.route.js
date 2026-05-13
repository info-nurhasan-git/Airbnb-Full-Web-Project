const express = require("express");
const Listing = require("../model/listing.model");
const Review = require("../model/review.model");
const mongoose = require("mongoose");
const router = express.Router();

const isLoggedIn = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }
  req.flash("error", "You must be logged in to access that page.");
  return res.redirect("/login");
};

//"/alllisting"
router.get("/", async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
});
//new rouw
router.get("/new", isLoggedIn, (req, res) => {
  res.render("listings/new.ejs");
});
router.get("/contact", (req, res) => {

  res.render("top/contact.ejs");

});
//Show Route
router.get("/:id", async (req, res) => {

  let { id } = req.params;

  const listing = await Listing.findById(id)
    .populate("reviews");

  // ⭐ listing না পেলে
  if (!listing) {

    req.flash("error", "Listing not found!");

    return res.redirect("/listings");
  }

  res.render("listings/show.ejs", { listing });

});

//Create Route
router.post("/", isLoggedIn, async (req, res) => {
  const newListing = new Listing(req.body.listing);
  await newListing.save();
  req.flash("success", "Listing Added Successfully!");
  res.redirect("/listings");
});

//Edit Route
router.get("/:id/edit", isLoggedIn, async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listings/edit.ejs", { listing });
});

//Update Route
router.put("/:id", isLoggedIn, async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  req.flash("success", "Listing Updated Successfully!");
  res.redirect(`/listings/${id}`);
});

//Delete Route
router.delete("/:id", isLoggedIn, async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted Successfully!");
  console.log(deletedListing);
  res.redirect("/listings");
});

module.exports = router;