const { withAndroidManifest } = require('expo/config-plugins');

/**
 * Tells Android that this app is a game. From version 16 on, tablets and open
 * foldables ignore a request to stay sideways, unless it comes from a game.
 */
module.exports = (config) =>
  withAndroidManifest(config, (c) => {
    c.modResults.manifest.application[0].$['android:appCategory'] = 'game';
    return c;
  });
