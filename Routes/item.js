const Verify = require("../authMiddleware");
const Item = require("../Models/Item");
const User = require("../Models/User");

const router = require("express").Router();

router.post("/save", Verify, async (req, res) => {
  try {
    const items = await Item.find({ userId: req.user.id });
    const userLim = await User.findOne({ _id: req.user.id });
    if (!userLim){
      return res.status(400).json({ message: "User not found" });
    }
    if (items.length>=userLim.itemsLimit){
      return res.status(400).json({ message: "You reached Your Limit" });
    }
    const newItem = new Item({
      userId: req.user.id,
      ...req.body,
    });

    const savedItem = await newItem.save();

    res.status(201).json({
      message: "Item saved successfully",
      item: savedItem,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while saving the item",
      error: error.message,
    });
  }
});

router.get("/search", Verify, async (req, res) => {
  const { query } = req.query; // Retrieve the search term from query parameters

  if (!query) {
    return res.status(400).json({ message: "Please provide a search term." });
  }

  try {
    // Search for items based on the query, matching either itemName or itemLocation
    const items = await Item.find({
      $or: [
        { itemName: { $regex: query, $options: "i" } }, // Case-insensitive search for itemName
        { itemLocation: { $regex: query, $options: "i" } }, // Case-insensitive search for itemLocation
      ],
      userId: req.user.id, // Only fetch items related to the authenticated user
    });

    if (items.length === 0) {
      return res
        .status(404)
        .json({ message: "No items found matching your search." });
    }

    res.status(200).json({ message: "Items found", items });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while searching for items",
      error: error.message,
    });
  }
});

router.get("/reminders", Verify, async (req, res) => {
  try {
    const items = await Item.find({ userId: req.user.id });

    // Map the items to return only the necessary fields
    const reminderItems = items.map((item) => ({
      id: item.id,
      name: item.itemName,
      frequency: item.itemReminder,
      lentBorrow: item.itemLentOrBorrowed,
      personName: item.itemLentOrBorrowedPersonName,
      hour: item.hours,
      minute:item.minutes
    }));

    // Send the reminder items as the response
    return res.json(reminderItems);
  } catch (error) {
    // Handle any errors that occur during the process
    console.error("Error fetching items:", error);
    return res
      .status(500)
      .json({ message: "Server error, unable to fetch items." });
  }
});

router.get("/:id", Verify, async (req, res) => {
  const { id } = req.params; // Get the item ID from the URL parameter

  try {
    // Find the item by ID and ensure it belongs to the authenticated user
    const item = await Item.findOne({ _id: id, userId: req.user.id });

    if (!item) {
      return res.status(404).json({
        message: "Item not found or you don't have permission to access it.",
      });
    }

    const user = await User.findById(req.user.id);
    const itemLocationId = item.itemLocation;
    if (item.itemLocation) {
      // Find the matching location from the user's locations
      const location = user.Location.find(
        (loc) => loc._id == item.itemLocation
      );
      if (location) {
        item.itemLocation = location.locationName; // Update item with location name (or any other location field you need)
      } else {
        item.itemLocation = "Location not found"; // In case the location doesn't match
      }
    }

    res.status(200).json({
      message: "Item found successfully",
      item,
      itemLocationId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while fetching the item",
      error: error.message,
    });
  }
});

router.get("/", Verify, async (req, res) => {
  try {
    // Retrieve all items related to the authenticated user
    const items = await Item.find({ userId: req.user.id });
    const userLim = await User.findOne({ _id: req.user.id });

    if (!userLim){
      return res.status(400).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Items retrieved successfully",
      items,
      limit:userLim.itemsLimit
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while fetching items",
      error: error.message,
    });
  }
});

router.put("/:id", Verify, async (req, res) => {
  const { id } = req.params; // Get the item ID from the URL parameter

  try {
    // Find the item by ID and ensure it belongs to the authenticated user
    const item = await Item.findOneAndUpdate(
      { _id: id, userId: req.user.id }, // Filter by item ID and user ID
      req.body, // Update fields from the request body
      { new: true } // Return the updated document
    );

    if (!item) {
      return res.status(404).json({
        message: "Item not found or you don't have permission to update it.",
      });
    }

    res.status(200).json({
      message: "Item updated successfully",
      item, // Return the updated item
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while updating the item",
      error: error.message,
    });
  }
});

router.delete("/:id", Verify, async (req, res) => {
  const { id } = req.params; // Get the item ID from the URL parameter

  try {
    // Find the item by ID and ensure it belongs to the authenticated user
    const item = await Item.findOneAndDelete({ _id: id, userId: req.user.id });

    if (!item) {
      return res.status(404).json({
        message: "Item not found or you don't have permission to delete it.",
      });
    }

    res.status(200).json({
      message: "Item deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "An error occurred while deleting the item",
      error: error.message,
    });
  }
});

module.exports = router;
