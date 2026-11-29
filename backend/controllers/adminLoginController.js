const { loginUser } = require("./loginController");

const adminLogin = async (req, res) => {
  // Delegate to unified login
  return loginUser(req, res);
};

module.exports = { adminLogin };
