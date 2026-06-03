const mongoose = require('mongoose');
const Utilisateur = require('./User');

const gestionnaireSchema = new mongoose.Schema({
  departement: { type: String, maxLength: 100 },
});

gestionnaireSchema.methods.ajouterPlat = async function (p) {
  const Plat = require('./Plat');
  return Plat.create(p);
};

gestionnaireSchema.methods.modifierPlat = async function (id, p) {
  const Plat = require('./Plat');
  return Plat.findByIdAndUpdate(id, p, { new: true });
};

gestionnaireSchema.methods.supprimerPlat = async function (id) {
  const Plat = require('./Plat');
  return Plat.findByIdAndDelete(id);
};

gestionnaireSchema.methods.creerMenu = async function (menu) {
  const Menu = require('./Menu');
  return Menu.create(menu);
};

gestionnaireSchema.methods.modifierMenu = async function (id, menu) {
  const Menu = require('./Menu');
  const m = await Menu.findById(id);
  if (!m) return null;
  return m.modifier(menu);
};

gestionnaireSchema.methods.supprimerMenu = async function (id) {
  const Menu = require('./Menu');
  return Menu.findByIdAndDelete(id);
};

gestionnaireSchema.methods.consulterMenus = async function () {
  const Menu = require('./Menu');
  return Menu.find().populate('plats');
};

gestionnaireSchema.methods.consulterPlats = async function () {
  const Plat = require('./Plat');
  return Plat.find();
};

const Gestionnaire = Utilisateur.discriminator('Gestionnaire', gestionnaireSchema);

module.exports = Gestionnaire;
