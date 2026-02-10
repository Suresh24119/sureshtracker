// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const { FileStore } = require('metro-cache');
const path = require('path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Override cacheStores to use a local cache directory on the D: drive (where space is available)
// instead of the default system temp directory on the full C: drive.
config.cacheStores = [
    new FileStore({
        root: path.join(__dirname, '.metro-cache'),
    }),
];

const { resolver } = config;

config.resolver = {
    ...resolver,
    assetExts: [...resolver.assetExts, 'wasm'],
};

module.exports = config;
