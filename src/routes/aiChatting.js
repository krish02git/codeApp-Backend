const express = require("express");
const userMiddleware = require("../middleware/userMiddleware");
const aiRouter = express.Router(); // Creates Route

const solveDoubt = require("../controllers/solveDoubt");

aiRouter.post("/ai", userMiddleware, solveDoubt);

module.exports = aiRouter;