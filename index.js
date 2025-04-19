const express = require("express");
const mongoose = require("mongoose");
const userRoute = require("./Routes/user");
const itemRoute = require("./Routes/item")
const forgetpasswordRoute = require("./Routes/forgetpassword")
const locationRoute = require("./Routes/location")
const dotenv = require("dotenv");
const cors = require("cors")

dotenv.config();

const app = express();
app.use(cors({
  origin:"*"
}))

app.use(express.json())
app.use("/api/user", userRoute);
app.use("/api/items",itemRoute)
app.use("/api/locations",locationRoute)
app.use("/api/forget-password",forgetpasswordRoute)


const connect = () => {
  mongoose
    .connect(process.env.MONGOURL)
    .then(() => console.log("DB Connected"))
    .catch((err) => console.log(err));
};
connect();
app.listen(process.env.PORT, () => {
  console.log(`Server Started at Port ${process.env.PORT}`);
});
