const userModel = require("../models/user.model");

async function listAgents(req, res) {
  const agents = await userModel.findAgents();

  return res.status(200).json({
    agents,
  });
}

module.exports = {
  listAgents,
};