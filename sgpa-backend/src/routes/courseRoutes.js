const criarRotasCrud = require('../utils/crudRouter');
const courseController = require('../controllers/courseController');

module.exports = criarRotasCrud(courseController); // US03
