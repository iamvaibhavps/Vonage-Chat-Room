require('dotenv').config();
const Vonage = require('@vonage/server-sdk').default;

let vonageClient = null;

const initVonageClient = () => {
  try {
    // Validate required environment variables
    if (!process.env.VONAGE_API_KEY || !process.env.VONAGE_API_SECRET) {
      throw new Error(
        'Missing required Vonage credentials: VONAGE_API_KEY and VONAGE_API_SECRET'
      );
    }

    vonageClient = new Vonage({
      apiKey: process.env.VONAGE_API_KEY,
      apiSecret: process.env.VONAGE_API_SECRET,
      applicationId: process.env.VONAGE_APPLICATION_ID,
      privateKey: process.env.VONAGE_PRIVATE_KEY_PATH,
    });

    console.log('Vonage client initialized successfully');
    return vonageClient;
  } catch (error) {
    console.error(`Vonage client initialization error: ${error.message}`);
    // Return null to allow graceful degradation in development
    return null;
  }
};

const getVonageClient = () => {
  if (!vonageClient) {
    vonageClient = initVonageClient();
  }
  return vonageClient;
};

module.exports = {
  initVonageClient,
  getVonageClient,
};
