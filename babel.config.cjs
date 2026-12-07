module.exports = function (api) {
  const testing = api.env("test");
  return {
    presets: [
      testing ? "module:@react-native/babel-preset" : "babel-preset-expo",
    ],
  };
};
