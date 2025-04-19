const router = require("express").Router();
const User = require("../Models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Verify = require("../authMiddleware");
const Item = require("../Models/Item");

// Register Route
router.post("/register", async (req, res) => {
  console.log(req.body);
  try {
    const { username, email, password } = req.body;

    // Check if the username or email already exists
    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Username or Email Already Exists",
        status: false,
      });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create a new user
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    // Generate JWT token for the newly registered user
    const token = jwt.sign({ id: newUser._id }, process.env.JWTKEY);

    // Respond with user info and token
    res.status(200).json({
      username: newUser.username,
      profile:newUser.profile,
      email: newUser.email,
      token: token,
    });
  } catch (err) {
    res.status(500).json({ message: err.message, status: false });
  }
});

// Login Route
router.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res
        .status(404)
        .json({ message: "Invalid Credentials", status: "false" });
    }

    const validPassword = await bcrypt.compare(
      req.body.password,
      user.password
    );
    if (!validPassword) {
      return res
        .status(400)
        .json({ message: "Invalid Credentials", status: "false" });
    }

    // Generate JWT token for the logged-in user
    const token = jwt.sign({ id: user._id }, process.env.JWTKEY);

    // Respond with user info and token
    res.status(200).json({
      username: user.username,
      email: user.email,
      profile:user.profile,
      token: token,
    });
  } catch (err) {
    res.status(500).json(err);
  }
});

router.post("/authWithGoogle", async (req, res) => {
  try {
    const { username, email, profile } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    let user = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (user) {
      // If user exists, generate a token and return the user data
      const token = jwt.sign({ id: user._id }, process.env.JWTKEY);

      return res.status(200).json({
        username: user.username,
        email: user.email,
        profile: user.profile,
        token,
      });
    } else {
      // Create new user
      const newUser = new User({
        username: username,
        email,
        profile: profile ,
        isGoogle:true
      });

      await newUser.save();

    
      const token = jwt.sign({ id: newUser._id }, process.env.JWTKEY);

      return res.status(201).json({
        username: newUser.username,
        email: newUser.email,
        profile: newUser.profile,
        token,
      });
    }
  } catch (error) {
    console.error("Google Auth Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});




router.post("/updateProfile", Verify, async (req, res) => {
  try {
    const { username, email ,profile} = req.body;

    // Check if username or email already exists (excluding current user)
    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
      _id: { $ne: req.user.id },
    });

    if (existingUser) {
      return res.status(400).json({ message: "Username or Email Already Exists", status: false });
    }

    // Find the user
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found", status: false });
    }

   

    // Update user details
    user.username = username || user.username;
    user.email = email || user.email;
    user.profile = profile || user.profile

    await user.save();

    res.status(200).json({
      username: user.username,
      email: user.email,
      profile: user.profile,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal Server Error", status: false });
  }
});

// router.get("/summary", Verify , async (req,res) => {
//   try{
//     const items = await Item.find({ userId: req.user.id });
//     const userLim = await User.findOne({ _id: req.user.id });
//     if (!userLim){
//       return res.status(404).json({ message: "User not found", status: false });
//     }
//     res.status(200).json({data:{
//       maxItems: userLim.itemsLimit,
//       itemCount:items.length
//     }})
//   }catch(err){
//     console.error(err);
//     res.status(500).json({ message: "Internal Server Error", status: false });
//   }
// })

module.exports = router;
