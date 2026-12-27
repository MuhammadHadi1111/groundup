/*
 * GroundUp config.
 *
 * Leave apiUrl empty to use local mode.
 * Local mode saves accounts on this device only (in the browser).
 *
 * To turn on real accounts:
 *   1. Deploy the worker in the worker/ folder on your Cloudflare account.
 *   2. Put the worker address here, like this:
 *        apiUrl: "https://groundup-api.muhammadfha86.workers.dev"
 *
 * See worker/README.md for the full steps.
 */
window.GROUNDUP_CONFIG = {
  apiUrl: "https://groundup-api.muhammadfha86.workers.dev"
};
