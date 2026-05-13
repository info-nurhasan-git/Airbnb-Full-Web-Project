const express = require("express");
const path = require("path");
const methodOverride = require("method-override");
const session = require("express-session");
const flash = require("connect-flash");
const dotenv = require("dotenv");
const ejsMate = require("ejs-mate");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;

dotenv.config();

const connectDB = require("./src/db/db");
const listingRoutes = require("./src/routes/listing.route");
const reviewRoutes = require("./src/routes/review.route");
const userRoutes = require("./src/routes/user.route");
const User = require("./src/model/user.model");

const app = express();

connectDB();

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

app.use(
  session({

    secret:
      process.env.SESSION_SECRET ||
      "airbnbsecret",

    resave: false,

    saveUninitialized: false,

    cookie: {

      expires:
        new Date(
          Date.now() + 7 * 24 * 60 * 60 * 1000
        ),

      maxAge:
        7 * 24 * 60 * 60 * 1000,

      httpOnly: true

    }

  })
);
app.use(flash());
// PASSPORT
app.use(passport.initialize());

app.use(passport.session());


// LOCAL STRATEGY
passport.use(
  new LocalStrategy(User.authenticate())
);


// SERIALIZE USER
passport.serializeUser(
  User.serializeUser()
);

passport.deserializeUser(
  User.deserializeUser()
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user;
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.cartCount = req.session.cart
    ? req.session.cart.reduce((total, item) => total + item.quantity, 0)
    : 0;
  next();
});

app.get("/", (req, res) => {
  res.redirect("/listings");
});

const foodItems = [
  {
    id: "fried-rice",
    name: "Fried Rice",
    price: 150,
    rating: "4.5",
    image:
      "https://images.unsplash.com/photo-1596560548464-f010549b84d7?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8ZnJpZWQlMjByaWNlfGVufDB8fDB8fHww"
  },
  {
    id: "chicken-biryani",
    name: "Chicken Biryani",
    price: 220,
    rating: "4.8",
    image:
      "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Y2hpY2tlbiUyMGJpcnlhbml8ZW58MHx8MHx8fDA%3D"
  },
  {
    id: "veg-pulao",
    name: "Veg Pulao",
    price: 130,
    rating: "4.3",
    image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84"
  },
  {
    id: "mango-juice",
    name: "Mango Juice",
    price: 80,
    rating: "4.6",
    image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b"
  },
  {
    id: "coca-cola",
    name: "Coca Cola",
    price: 60,
    rating: "4.2",
    image: "https://images.unsplash.com/photo-1629203851122-3726ecdf080e"
  },
  {
    id: "burger",
    name: "Burger",
    price: 120,
    rating: "4.7",
    image:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTR8fGJ1cmdlciUyMHJlc3RhdXJhbnR8ZW58MHx8MHx8fDA%3D"
  },
  {
    id: "pizza",
    name: "Pizza",
    price: 250,
    rating: "4.9",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8cGl6emF8ZW58MHx8MHx8fDA%3D"
  },
  {
    id: "french-fries",
    name: "French Fries",
    price: 90,
    rating: "4.4",
    image: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5"
  },
  {
    id: "noodles",
    name: "Noodles",
    price: 110,
    rating: "4.3",
    image:
      "https://images.unsplash.com/photo-1634864572865-1cf8ff8bd23d?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjR8fG5vb2RsZXN8ZW58MHx8MHx8fDA%3D"
  },
  {
    id: "ice-cream",
    name: "Ice Cream",
    price: 70,
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1501443762994-82bd5dace89a"
  }
];

app.get("/foods", (req, res) => {
  res.render("navicon/foods.ejs", { foods: foodItems });
});

app.post("/cart/add", (req, res) => {
  const { itemId } = req.body;
  const item = foodItems.find((food) => food.id === itemId);
  if (!item) {
    req.flash("error", "Unable to add item to cart.");
    return res.redirect("/foods");
  }

  if (!req.session.cart) {
    req.session.cart = [];
  }

  const existing = req.session.cart.find((cartItem) => cartItem.id === itemId);
  if (existing) {
    existing.quantity += 1;
  } else {
    req.session.cart.push({ ...item, quantity: 1 });
  }

  req.flash("success", `${item.name} added to cart.`);
  res.redirect("/foods");
});

app.get("/cart", (req, res) => {
  const cart = req.session.cart || [];
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.render("navicon/cart.ejs", { cart, total });
});

app.post("/cart/remove", (req, res) => {
  const { itemId } = req.body;
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter((item) => item.id !== itemId);
  }
  req.flash("success", "Item removed from cart.");
  res.redirect("/cart");
});

app.post("/cart/clear", (req, res) => {
  req.session.cart = [];
  req.flash("success", "Cart cleared.");
  res.redirect("/cart");
});

 
//location
app.get("/locations", (req, res) => {

  const locations = [

    {
      name: "Kolkata",
      country: "India",
      image:
        "https://images.unsplash.com/photo-1590766940554-634a7ed41450"
    },

    {
      name: "Paris",
      country: "France",
      image:
        "https://images.unsplash.com/photo-1502602898657-3e91760cbb34"
    },

    {
      name: "Dubai",
      country: "UAE",
      image:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c"
    },

    {
      name: "New York",
      country: "USA",
      image:
        "https://images.unsplash.com/photo-1499092346589-b9b6be3e94b2"
    },

    {
      name: "Tokyo",
      country: "Japan",
      image:
        "https://images.unsplash.com/photo-1549692520-acc6669e2f0c"
    },

    {
      name: "London",
      country: "UK",
      image:
        "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad"
    }

  ];

  res.render(
    "navicon/locations.ejs",
    { locations }
  );

});
//travel
app.get("/travel", (req, res) => {

  const travels = [

    {
      title: "Beach Vacation",
      location: "Goa, India",
      image:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e"
    },

    {
      title: "Mountain Adventure",
      location: "Manali, India",
      image:
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb"
    },

    {
      title: "City Tour",
      location: "Dubai, UAE",
      image:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c"
    },

    {
      title: "Nature Trip",
      location: "Switzerland",
      image:
        "https://images.unsplash.com/photo-1501785888041-af3ef285b470"
    },

    {
      title: "Desert Safari",
      location: "Rajasthan, India",
      image:
        "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1"
    },

    {
      title: "Snow Travel",
      location: "Kashmir, India",
      image:
        "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66"
    }

  ];

  res.render(
    "navicon/travel.ejs",
    { travels }
  );

});
//wifi
app.get("/wifi", (req, res) => {

  const wifiPlans = [

    {
      name: "Basic Wifi",
      speed: "50 Mbps",
      price: "₹499 / month",
      image:
        "https://images.unsplash.com/photo-1527689368864-3a821dbccc34"
    },

    {
      name: "Home Wifi",
      speed: "100 Mbps",
      price: "₹799 / month",
      image:
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3"
    },

    {
      name: "Gaming Wifi",
      speed: "200 Mbps",
      price: "₹1299 / month",
      image:
        "https://images.unsplash.com/photo-1518770660439-4636190af475"
    },

    {
      name: "Office Wifi",
      speed: "300 Mbps",
      price: "₹1999 / month",
      image:
        "https://images.unsplash.com/photo-1496171367470-9ed9a91ea931"
    },

    {
      name: "Unlimited Wifi",
      speed: "500 Mbps",
      price: "₹2499 / month",
      image:
        "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d"
    },

    {
      name: "Premium Fiber",
      speed: "1 Gbps",
      price: "₹3999 / month",
      image:
        "https://images.unsplash.com/photo-1451187580459-43490279c0fa"
    }

  ];

  res.render(
    "navicon/wifi.ejs",
    { wifiPlans }
  );

});
//parking
app.get("/parking", (req, res) => {

  const parkings = [

    {
      name: "City Parking",
      location: "Kolkata",
      price: "₹50 / hour",
      image:
        "https://images.unsplash.com/photo-1506521781263-d8422e82f27a"
    },

    {
      name: "Mall Parking",
      location: "Delhi",
      price: "₹100 / hour",
      image:
        "https://images.unsplash.com/photo-1486006920555-c77dcf18193c"
    },

    {
      name: "Airport Parking",
      location: "Mumbai",
      price: "₹200 / hour",
      image:
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70"
    },

    {
      name: "Hotel Parking",
      location: "Goa",
      price: "₹80 / hour",
      image:
        "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7"
    },

    {
      name: "VIP Parking",
      location: "Bangalore",
      price: "₹300 / hour",
      image:
        "https://images.unsplash.com/photo-1502877338535-766e1452684a"
    },

    {
      name: "Secure Parking",
      location: "Hyderabad",
      price: "₹120 / hour",
      image:
        "https://images.unsplash.com/photo-1494976388531-d1058494cdd8"
    }

  ];

  res.render(
    "navicon/parking.ejs",
    { parkings }
  );

});
//toprated
app.get("/top-rated", (req, res) => {

  const topRated = [

    {
      name: "Luxury Beach House",
      rating: "4.9 ⭐",
      location: "Goa, India",
      image:
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85"
    },

    {
      name: "Mountain Resort",
      rating: "4.8 ⭐",
      location: "Manali, India",
      image:
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb"
    },

    {
      name: "City Apartment",
      rating: "4.7 ⭐",
      location: "Mumbai, India",
      image:
        "https://images.unsplash.com/photo-1494526585095-c41746248156"
    },

    {
      name: "Royal Palace Hotel",
      rating: "5.0 ⭐",
      location: "Jaipur, India",
      image:
        "https://images.unsplash.com/photo-1445019980597-93fa8acb246c"
    },

    {
      name: "Modern Villa",
      rating: "4.9 ⭐",
      location: "Dubai, UAE",
      image:
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750"
    },

    {
      name: "Lake View Resort",
      rating: "4.8 ⭐",
      location: "Kashmir, India",
      image:
        "https://images.unsplash.com/photo-1501785888041-af3ef285b470"
    }

  ];

  res.render(
    "navicon/toprated.ejs",
    { topRated }
  );

});
//hotels
app.get("/hotels", (req, res) => {

  const hotels = [

    {
      name: "Taj Palace",
      location: "Mumbai, India",
      price: "₹8,500 / night",
      rating: "4.9 ⭐",
      image:
        "https://images.unsplash.com/photo-1566073771259-6a8506099945"
    },

    {
      name: "Sea View Resort",
      location: "Goa, India",
      price: "₹6,200 / night",
      rating: "4.8 ⭐",
      image:
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b"
    },

    {
      name: "Mountain Palace",
      location: "Manali, India",
      price: "₹5,400 / night",
      rating: "4.7 ⭐",
      image:
        "https://images.unsplash.com/photo-1445019980597-93fa8acb246c"
    },

    {
      name: "Royal Hotel",
      location: "Jaipur, India",
      price: "₹7,100 / night",
      rating: "5.0 ⭐",
      image:
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267"
    },

    {
      name: "Luxury Stay",
      location: "Dubai, UAE",
      price: "₹12,000 / night",
      rating: "4.9 ⭐",
      image:
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85"
    },

    {
      name: "Lake View Hotel",
      location: "Kashmir, India",
      price: "₹6,800 / night",
      rating: "4.8 ⭐",
      image:
        "https://images.unsplash.com/photo-1501785888041-af3ef285b470"
    }

  ];

  res.render(
    "navicon/hotels.ejs",
    { hotels }
  );

});








app.use("/listings", listingRoutes);
app.use("/listings/:id/reviews", reviewRoutes);
app.use("/", userRoutes);

app.use((req, res) => {
  res.status(404).render("error/error.ejs");
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});