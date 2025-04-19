const router = require("express").Router();
const Verify = require("../authMiddleware");
const User = require("../Models/User");

router.get("/", Verify, async (req, res) => {
  try {
    const user = await User.findById(req.user.id); // Assuming req.user.id is set via Verify middleware
    const customLocations = user.Location.filter((loc)=> loc.isCustom);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Send the user's locations in the response
    res.status(200).json({
      message: "Locations retrieved successfully",
      locations: user.Location,
      customLocation: customLocations,
      limit: user.customLocationLimit,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while fetching locations.",
      error: error.message,
    });
  }
});

router.post("/save", Verify, async (req, res) => {
  try {
    const { locationName , isCustom } = req.body;

    if (!locationName) {
      return res.status(400).json({
        message: "Location name is required.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    const customLocations = user.Location.filter((loc)=> loc.isCustom);
    if (customLocations.length>=user.customLocationLimit){
      return res.status(404).json({
        message: "You reached your limit",
      });
    }

    // Add the new location to the user's Location array
    user.Location.push({ locationName , isCustom });

    // Save the user document with the new location
    const updatedUser = await user.save();

    // Send a success response
    res.status(201).json({
      message: "Location saved successfully",
      location: { locationName , isCustom }, // Return the location name added
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while saving the location.",
      error: error.message,
    });
  }
});

router.delete("/delete/:locationId", Verify, async (req, res) => {
  try {
    const { locationId } = req.params; // The ID of the location to delete

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Find and remove the location from the user's Location array
    const locationIndex = user.Location.findIndex(
      (location) => location._id.toString() === locationId
    );

    if (locationIndex === -1) {
      return res.status(404).json({
        message: "Location not found",
      });
    }

    // Remove the location
    user.Location.splice(locationIndex, 1);

    // Save the updated user document
    await user.save();

    res.status(200).json({
      message: "Location deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while deleting the location.",
      error: error.message,
    });
  }
});
router.put("/edit/:locationId", Verify, async (req, res) => {
  try {
    const { locationId } = req.params; // The ID of the location to update
    const { newLocationName } = req.body; // The new location name

    if (!newLocationName) {
      return res.status(400).json({
        message: "New location name is required.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Find the location in the user's Location array
    const location = user.Location.find(
      (location) => location._id.toString() === locationId
    );

    if (!location) {
      return res.status(404).json({
        message: "Location not found",
      });
    }

    // Update the location's name
    location.locationName = newLocationName;

    // Save the updated user document
    await user.save();

    res.status(200).json({
      message: "Location updated successfully",
      location: { locationName: newLocationName },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while updating the location.",
      error: error.message,
    });
  }
});

module.exports = router;
