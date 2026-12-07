const criarRotasCrud = require('../utils/crudRouter');
const projectController = require('../controllers/projectController');

module.exports = criarRotasCrud(projectController); // US03
