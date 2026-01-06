const express = require('express');
const { handleUserSignup, handleUserLogin } = require('../controllers/user')
const router = express.Router();

router.post('/', handleUserSignup) // for signup - and once signup -> login route showing url shortner - after authenticated
router.post('/login', handleUserLogin)
module.exports = router