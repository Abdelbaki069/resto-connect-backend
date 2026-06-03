const mongoose = require('mongoose');
const Utilisateur = require('./User');

const administrateurSchema = new mongoose.Schema({
  matricule:   { type: String, maxLength: 30 },
  permissions: { type: [String], default: [] },
});

administrateurSchema.methods.gererUtilisateur = async function (id) {
  const Utilisateur = require('./User');
  return Utilisateur.findById(id);
};

administrateurSchema.methods.activerCompte = async function (id) {
  const Etudiant = require('./Etudiant');
  const etudiant = await Etudiant.findById(id);
  if (!etudiant) return false;
  etudiant.statut = 'actif';
  await etudiant.save();
  return true;
};

administrateurSchema.methods.bloquerCompte = async function (id) {
  const Etudiant = require('./Etudiant');
  const etudiant = await Etudiant.findById(id);
  if (!etudiant) return false;
  etudiant.statut = etudiant.statut === 'suspendu' ? 'actif' : 'suspendu';
  await etudiant.save();
  return true;
};

administrateurSchema.methods.rechargerSolde = async function (idEtudiant, montant) {
  const Transaction = require('./Transaction');
  await Transaction.crediter(idEtudiant, montant, 'Recharge par administrateur');
};

administrateurSchema.methods.scannerQRCode = async function (code) {
  const QRCode = require('./QRCode');
  return QRCode.findOne({ code_unique: code }).populate('id_reservation');
};

administrateurSchema.methods.validerRepas = async function (qrCode) {
  if (!qrCode) return false;
  if (qrCode.utilise) return false;
  if (qrCode.isExpire()) return false;
  const Reservation = require('./Reservation');
  const reservation = await Reservation.findById(qrCode.id_reservation);
  if (!reservation) return false;
  qrCode.utilise = true;
  await qrCode.save();
  reservation.statut = 'consommee';
  await reservation.save();
  return true;
};

administrateurSchema.methods.consulterStats = async function () {
  const TableauDeBord = require('./TableauDeBord');
  return TableauDeBord.genererStats();
};

administrateurSchema.methods.consulterTableauDeBord = async function () {
  const TableauDeBord = require('./TableauDeBord');
  return TableauDeBord.exporterRapport();
};

administrateurSchema.methods.exporterRapport = async function (periode) {
  const TableauDeBord = require('./TableauDeBord');
  return TableauDeBord.exporterRapport(periode?.debut, periode?.fin);
};

const Administrateur = Utilisateur.discriminator('Administrateur', administrateurSchema);

module.exports = Administrateur;
