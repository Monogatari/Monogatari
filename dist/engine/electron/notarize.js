/* eslint no-undef: off */

/**
 * =======================================
 * Monogatari macOS Notarization
 * =======================================
 *
 * electron-builder runs this after it signs the macOS app (the "afterSign"
 * entry in package.json), to send the app to Apple for notarization. It needs
 * three values, from the environment or from a .env file next to
 * package.json:
 *
 *   APPLEID      The Apple ID of your Apple Developer account.
 *   APPLEIDPASS  An app-specific password for that Apple ID.
 *   APPLETEAM    Your team ID, on the Membership page of your developer account.
 *
 * Without any of them, the app is built without being notarized.
 * */

const REQUIRED_VARIABLES = ['APPLEID', 'APPLEIDPASS', 'APPLETEAM'];

require('dotenv').config();

const { notarize } = require('@electron/notarize');

exports.default = async (context) => {
  const { electronPlatformName, appOutDir } = context;

  if (electronPlatformName !== 'darwin') {
    return;
  }

  const missing = REQUIRED_VARIABLES.filter((name) => !process.env[name]);

  if (missing.length === REQUIRED_VARIABLES.length) {
    console.log('Skipping notarization: set APPLEID, APPLEIDPASS and APPLETEAM to notarize the macOS app.');

    return;
  }

  if (missing.length > 0) {
    throw new Error(`Notarization needs ${missing.join(', ')} as well. Set them in the environment or in a .env file next to package.json.`);
  }

  const appName = context.packager.appInfo.productFilename;

  return await notarize({
    appPath: `${appOutDir}/${appName}.app`,
    appleId: process.env.APPLEID,
    appleIdPassword: process.env.APPLEIDPASS,
    teamId: process.env.APPLETEAM,
  });
};
