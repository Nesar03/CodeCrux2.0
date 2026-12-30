const express = require('express');
const aiRouter =  express.Router();
const userMiddleware = require("../middleware/userMiddleware");
const createRateLimiter = require("../middleware/rateLimit");
const solveDoubt = require('../controllers/solveDoubt');

const aiLimiter = createRateLimiter({
    prefix: 'ai',
    max: 1,
    windowSeconds: 120,
    byUser: true,
    message: 'Too many AI chat requests. Please wait a moment and try again.'
});

aiRouter.post('/chat', userMiddleware, aiLimiter, solveDoubt);

module.exports = aiRouter;