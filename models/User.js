const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { RoleEnum } = require('./enums');

const utilisateurSchema = new mongoose.Schema({
  nom:          { type: String, required: true, maxLength: 80 },
  prenom:       { type: String, required: true, maxLength: 80 },
  email:        { type: String, required: true, unique: true, maxLength: 150, lowercase: true },
  mot_de_passe: { type: String, required: true },
  role:         { type: String, enum: Object.values(RoleEnum), required: true },
}, {
  discriminatorKey: 'type',
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

utilisateurSchema.statics.seConnecter = async function (email, mdp) {
  const utilisateur = await this.findOne({ email });
  if (!utilisateur) return null;
  const valide = await bcrypt.compare(mdp, utilisateur.mot_de_passe);
  return valide ? utilisateur : null;
};

utilisateurSchema.methods.seDeconnecter = function () {
  return true;
};

utilisateurSchema.methods.motDePasseOublie = async function () {
  return this.email;
};

utilisateurSchema.methods.modifierProfil = async function (modifications) {
  const champsAutorises = ['nom', 'prenom', 'email'];
  champsAutorises.forEach(champ => {
    if (modifications[champ] !== undefined) this[champ] = modifications[champ];
  });
  await this.save();
  return this;
};

utilisateurSchema.methods.changerMotDePasse = async function (ancien, nouveau) {
  const valide = await bcrypt.compare(ancien, this.mot_de_passe);
  if (!valide) return false;
  const sel = await bcrypt.genSalt(10);
  this.mot_de_passe = await bcrypt.hash(nouveau, sel);
  await this.save();
  return true;
};

const Utilisateur = mongoose.model('Utilisateur', utilisateurSchema, 'utilisateurs');

module.exports = Utilisateur;
