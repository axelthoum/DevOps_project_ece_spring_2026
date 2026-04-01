const express = require("express");
const userController = require("../controllers/user");

const router = express.Router();

router.post("/", (req, res) => {
  userController.create(req.body, (err, result) => {
    if (err) return res.status(400).json({ status: "error", msg: err.message });
    res.status(201).json({ status: "success", msg: result });
  });
});

router.get("/:username", (req, res) => {
  userController.get(req.params.username, (err, result) => {
    if (err) return res.status(404).json({ status: "error", msg: err.message });
    res.status(200).json({ status: "success", data: result });
  });
});

module.exports = router;