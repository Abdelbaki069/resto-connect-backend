const mongoose = require('mongoose');
const Utilisateur = require('./User');
const { StatutEtudiantEnum } = require('./enums');

const etudiantSchema = new mongoose.Schema({
  numero_etudiant:  { type: String, sparse: true, maxLength: 30 },
  solde:            { type: Number, default: 0, min: 0 },
  statut:           { type: String, enum: Object.values(StatutEtudiantEnum), default: StatutEtudiantEnum.ACTIF },
  date_inscription: { type: Date, default: Date.now },
});

etudiantSchema.methods.consulterSolde = function () {
  return this.solde;
};

etudiantSchema.methods.consulterMenus = async function () {
  const Menu = require('./Menu');
  return Menu.find().populate('plats');
};

etudiantSchema.methods.reserverRepas = async function (dateRepas, platId) {
  const Reservation = require('./Reservation');
  const reservation = await Reservation.create({
    id_etudiant: this._id,
    id_plat: platId,
    date_reservation: new Date(),
    date_repas: dateRepas,
    statut: 'confirmee',
  });
  return reservation;
};

etudiantSchema.methods.annulerReservation = async function (id) {
  const Reservation = require('./Reservation');
  const reservation = await Reservation.findById(id);
  if (!reservation) return false;
  return reservation.annuler();
};

etudiantSchema.methods.afficherQRCode = async function (reservationId) {
  const QRCode = require('./QRCode');
  return QRCode.findOne({ id_reservation: reservationId });
};

etudiantSchema.methods.consulterHistorique = async function () {
  const Transaction = require('./Transaction');
  return Transaction.find({ id_etudiant: this._id }).sort({ date_transaction: -1 });
};

etudiantSchema.methods.isActif = function () {
  return this.statut === StatutEtudiantEnum.ACTIF;
};

etudiantSchema.methods.isSoldeOk = function (prix) {
  return this.solde >= prix;
};
const Etudiant = Utilisateur.discriminator('Etudiant', etudiantSchema);

module.exports = Etudiant;
