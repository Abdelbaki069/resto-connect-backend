const mongoose = require('mongoose');

const platSchema = new mongoose.Schema({
  nom:            { type: String, required: true, maxLength: 150 },
  description:    { type: String },
  photo:          { type: String, maxLength: 500 },
  prix:           { type: Number, required: true, min: 0 },
  allergenes:     { type: [String], default: [] },
  infos_nutri:    { type: String },
  est_disponible: { type: Boolean, default: true },
  categorie:      { type: String, maxLength: 100 },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

platSchema.methods.getInfo = function () {
  return {
    nom: this.nom,
    description: this.description,
    prix: this.prix,
    allergenes: this.allergenes,
    infos_nutri: this.infos_nutri,
  };
};

platSchema.methods.setPhoto = function (uri) {
  this.photo = uri;
};

platSchema.methods.isDisponible = function () {
  return this.est_disponible;
};

platSchema.methods.setDisponible = function (val) {
  this.est_disponible = val;
};

platSchema.methods.getAllergenes = function () {
  return this.allergenes;
};

module.exports = mongoose.model('Plat', platSchema, 'plats');
