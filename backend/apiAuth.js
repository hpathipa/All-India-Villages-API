const VALID_API_KEY = "test_api_key_123";
const VALID_API_SECRET = "test_secret_123";

function apiAuth(req, res, next) {
    const apiKey = req.headers["x-api-key"];
    const apiSecret = req.headers["x-api-secret"];

    if (!apiKey) {
    // TEMPORARY: allow browser testing
    return next();
}

    if (apiKey !== VALID_API_KEY) {
        return res.status(403).json({
            success: false,
            message: "Invalid API Key"
        });
    }

    if (req.method !== "GET") {
        if (!apiSecret || apiSecret !== VALID_API_SECRET) {
            return res.status(403).json({
                success: false,
                message: "Invalid API Secret"
            });
        }
    }

    next();
}

module.exports = apiAuth;