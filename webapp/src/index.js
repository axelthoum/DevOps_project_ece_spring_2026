const express = require("express");
const userRouter = require("./routes/user");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World! Welcome to our DevOps project.");
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/user", userRouter);

const server = app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

module.exports = app;