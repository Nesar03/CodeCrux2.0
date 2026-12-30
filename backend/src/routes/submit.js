
const express = require('express');
const submitRouter = express.Router();
const userMiddleware = require("../middleware/userMiddleware");
const createRateLimiter = require("../middleware/rateLimit");
const {submitCode,runCode} = require("../controllers/userSubmission");

const submitLimiter = createRateLimiter({
    prefix: 'submit',
    max: 15,
    windowSeconds: 60,
    byUser: true,
    message: 'Too many code execution requests. Please wait a moment and try again.'
});

submitRouter.post("/submit/:id", userMiddleware, submitLimiter, submitCode);
submitRouter.post("/run/:id",userMiddleware, submitLimiter, runCode);

module.exports = submitRouter;
