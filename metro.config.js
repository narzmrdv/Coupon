const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// This machine has only ~8GB RAM; Metro's default worker count (cores - 1)
// runs the bundler out of memory mid-build ("Zone Allocation failed").
config.maxWorkers = 1;

module.exports = withNativeWind(config, { input: './global.css' });
