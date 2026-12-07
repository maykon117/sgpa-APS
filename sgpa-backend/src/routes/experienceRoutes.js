const criarRotasCrud = require('../utils/crudRouter');
const experienceController = require('../controllers/experienceController');

module.exports = criarRotasCrud(experienceController); // US03
