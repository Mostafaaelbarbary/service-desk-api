const express = require("express");

const authenticate = require("../middleware/auth");
const authorize = require("../middleware/roles");
const { asyncHandler } = require("../middleware/errorHandler");
const { listAgents } = require("../controllers/user.controller");

const router = express.Router();

router.use(authenticate);

router.get(
  "/agents",
  authorize("admin"),
  asyncHandler(listAgents)
);

module.exports = router;