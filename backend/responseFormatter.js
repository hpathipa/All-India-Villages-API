function formatResponse(data) {
    return {
        success: true,
        count: Array.isArray(data) ? data.length : 1,
        data: data,
        meta: {
            requestId: "req_" + Date.now(),
            responseTime: Math.floor(Math.random() * 100)
        }
    };
}

module.exports = formatResponse;