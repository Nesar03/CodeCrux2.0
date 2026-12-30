const express = require('express');

const authRouter =  express.Router();
const {register, login,logout, adminRegister,deleteProfile,getProfile} = require('../controllers/userAuthent')
const userMiddleware = require("../middleware/userMiddleware");
const adminMiddleware = require('../middleware/adminMiddleware');
const createRateLimiter = require('../middleware/rateLimit');

const registerLimiter = createRateLimiter({
    prefix: 'register',
    max: 10,
    windowSeconds: 15 * 60,
    message: 'Too many signup attempts. Please try again later.'
});

const loginLimiter = createRateLimiter({
    prefix: 'login',
    max: 15,
    windowSeconds: 15 * 60,
    message: 'Too many login attempts. Please try again later.'
});

// Register
authRouter.post('/register', registerLimiter, register);
authRouter.post('/login', loginLimiter, login);
authRouter.post('/logout', userMiddleware, logout);
authRouter.post('/admin/register', adminMiddleware ,adminRegister); 
authRouter.delete('/deleteProfile',userMiddleware,deleteProfile);
authRouter.get('/check',userMiddleware,(req,res)=>{

    const reply = {
        firstName: req.result.firstName,
        emailId: req.result.emailId,
        _id:req.result._id,
        role:req.result.role,
    }

    res.status(200).json({
        user:reply,
        message:"Valid User"
    });
})
authRouter.get('/getProfile',userMiddleware,getProfile);


module.exports = authRouter;



