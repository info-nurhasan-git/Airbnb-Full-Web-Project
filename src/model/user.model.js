const mongoose = require("mongoose");

const passportLocalMongooseModule = require(
  "passport-local-mongoose"
);
const passportLocalMongoose =
  passportLocalMongooseModule.default ||
  passportLocalMongooseModule;

const userSchema = new mongoose.Schema({

  username: {
    type: String,
    required: true,
    unique: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  }

});


// ⭐ PLUGIN
userSchema.plugin(
  passportLocalMongoose
);

const User = mongoose.model(
  "User",
  userSchema
);

module.exports = User;