//Middleware to check users and userid -> middleware handles the whole authentication
const { getUser } = require('../service/auth')

async function restrictToLoggedinUserOnly(req, res, next) {
    const userUid = req.cookies?.uid;
    if (!userUid) {
        return res.redirect('/login') // if userid does not match -> /login
    }
    const user = getUser(userUid); // To check if a user exists or not

    if (!user) return res.redirect('/login') // If no user then -> /login

    req.user = user; //If all good -> then moves to next()
    next()
}

async function checkAuth(req, res, next) {
  const userUid = req.cookies?.uid;

  const user = getUser(userUid);

  req.user = user;
  next();
}

module.exports = {
    restrictToLoggedinUserOnly,
    checkAuth
}