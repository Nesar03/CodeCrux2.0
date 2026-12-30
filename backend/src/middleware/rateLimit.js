const crypto = require('crypto');
const redisClient = require('../config/redis');

const createRateLimiter = ({ prefix, max, windowSeconds, byUser = false, message }) => {
    const windowMs = windowSeconds * 1000;

    return async (req, res, next) => {
        try {
            const id = byUser && req.result?._id
                ? `user:${req.result._id}`
                : `ip:${req.ip || 'unknown'}`;
            const key = `rl:${prefix}:${id}`;

            const now = Date.now();
            const windowStart = now - windowMs;

            // Remove timestamps older than the rolling window
            await redisClient.zRemRangeByScore(key, 0, windowStart);

            // Count requests remaining in the window
            const count = await redisClient.zCard(key);

            if (count >= max) {
                // Calculate exact Retry-After from oldest remaining timestamp
                const oldest = await redisClient.zRangeWithScores(key, 0, 0);
                const retryAfter = oldest.length > 0
                    ? Math.max(1, Math.ceil((oldest[0].score + windowMs - now) / 1000))
                    : windowSeconds;

                res.set('Retry-After', String(retryAfter));
                return res.status(429).json({
                    message: message || 'Too many requests. Please try again later.'
                });
            }

            // Record this request with a unique member and refresh TTL
            await redisClient.zAdd(key, {
                score: now,
                value: `${now}:${crypto.randomUUID()}`
            });
            await redisClient.expire(key, windowSeconds);

            next();
        } catch (err) {
            console.error(`Rate limiter error (${prefix}):`, err.message);
            next(); // Fail open if Redis has a temporary hiccup
        }
    };
};

module.exports = createRateLimiter;
