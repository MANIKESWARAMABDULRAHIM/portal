const crypto = require("crypto");

/**
 * Generates a readable uppercase alphanumeric reference code, e.g. BB-PRJ-4F9A1C.
 */
const generateReference = (prefix = "BB") => {
    const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    return `${prefix}-${suffix}`;
};

module.exports = { generateReference };
