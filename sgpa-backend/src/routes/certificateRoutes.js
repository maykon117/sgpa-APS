const criarRotasCrud = require('../utils/crudRouter');
const certificateController = require('../controllers/certificateController');

module.exports = criarRotasCrud(certificateController); // US03
