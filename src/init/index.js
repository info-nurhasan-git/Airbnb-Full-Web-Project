require("dotenv").config({ path: "../../.env" });

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../model/listing.model.js");
const connectDB = require("../db/db.js");

const initDB = async () => {
  try {
    await connectDB();

    await Listing.deleteMany({});

    await Listing.insertMany(initData.data);

    console.log("Data was initialized");

    mongoose.connection.close();
  } catch (err) {
    console.log(err);
  }
};

initDB();