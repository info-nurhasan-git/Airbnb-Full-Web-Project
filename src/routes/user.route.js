const express = require("express");

const bcrypt = require("bcrypt");

const User = require("../model/user.model");

const router = express.Router();


// SIGNUP PAGE
router.get("/signup", (req, res) => {

  res.render("users/signup.ejs");

});


// LOGIN PAGE
router.get("/login", (req, res) => {

  res.render("users/login.ejs");

});


// SIGNUP
router.post("/signup", async (req, res) => {

  try {

    let { username, email, password } = req.body.user;

    // HASH PASSWORD
    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new User({
      username,
      email,
      password: hashedPassword
    });

    await newUser.save();

    req.session.user = {
      id: newUser._id,
      username: newUser.username,
      email: newUser.email,
    };

    req.flash("success", "Signup Successful!");

    res.redirect("/listings");

  } catch (err) {

    req.flash("error", err.message);

    res.redirect("/signup");

  }

});


// LOGIN
router.post("/login", async (req, res) => {

  let { email, password } = req.body.user;

  const foundUser = await User.findOne({ email });

  if (!foundUser) {

    req.flash("error", "User not found");

    return res.redirect("/login");
  }

  // COMPARE PASSWORD
  const validUser = await bcrypt.compare(
    password,
    foundUser.password
  );

  if (!validUser) {

    req.flash("error", "Invalid Password");

    return res.redirect("/login");
  }

  req.session.user = {
    id: foundUser._id,
    username: foundUser.username,
    email: foundUser.email,
  };

  req.flash("success", "Welcome Back!");

  res.redirect("/listings");

});

// LOGOUT
router.get("/logout", (req, res) => {
  req.session.user = null;
  req.flash("success", "You are logged out!");
  res.redirect("/listings");
});

module.exports = router;