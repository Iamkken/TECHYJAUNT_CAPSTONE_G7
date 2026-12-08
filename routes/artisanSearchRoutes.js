
const express = require('express');
const router = express.Router();

const { getArtisans } = require('../controllers/artisanSearchController');

router.get('/', getArtisans);

module.exports = router;
