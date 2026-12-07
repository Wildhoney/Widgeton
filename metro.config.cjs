const path = require("node:path");
const {
  getDefaultConfig,
} = require("./example/node_modules/expo/metro-config");
module.exports = getDefaultConfig(path.join(__dirname, "example"));
module.exports.watchFolders = [__dirname];
