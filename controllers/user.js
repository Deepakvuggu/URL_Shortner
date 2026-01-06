//handleUsersignup func to handle user sign up and once signed - redirect/render the 'home' page
const { v4: uuidv4 } = require('uuid') // importing uuid - inorder to generate universally unique identifiers(uuid) in our app
const User = require('../models/user')
const { setUser } = require('../service/auth')


async function handleUserSignup(req, res) {
    const { name, email, password } = req.body;
    try {
        await User.create({ name, email, password });
        // Redirect back to signup page but with the success flag
        return res.redirect('/signup?success=true');
    } catch (error) {
        return res.render('signup', { error: "Something went wrong." });
    }
}
async function handleUserLogin(req, res) {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password })
    if (!user) {
        return res.render('login', {
            error: 'Invalid Username or password'
        })
    };
    const sessionId = uuidv4(); // Creating a session Id - If login is successfull
    setUser(sessionId, user);
    res.cookie("uid", sessionId) //settingup cookie to store the sessionId
    return res.redirect('/')   //If wrong username or password - redirect to the homepage
}
module.exports = {
    handleUserSignup,
    handleUserLogin
}