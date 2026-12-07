const criarRotasCrud = require('../utils/crudRouter');
const skillController = require('../controllers/skillController');

module.exports = criarRotasCrud(skillController); // US03
