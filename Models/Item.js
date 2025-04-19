const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema({
    
    userId:{type:String,required:true},
    itemName:{type:String,required:true},
    itemDescription:{type:String,required:true},
    itemLocation:{type:String,required:true},
    itemReminder:{type:String},
    itemLentOrBorrowed:{type:String},
    itemLentOrBorrowedPersonName:{type:String},
    hours:{type:Number},
    minutes:{type:Number},


},{timestamps:true})

module.exports = mongoose.model("Item",ItemSchema)