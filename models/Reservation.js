const mongoose = require('mongoose');
const { StatutResaEnum } = require('./enums');

const reservationSchema = new mongoose.Schema({
  id_etudiant:      { type: mongoose.Schema.Types.ObjectId, ref: 'Etudiant', required: true },
  id_plat:          { type: mongoose.Schema.Types.ObjectId, ref: 'Plat', required: true },
  id_menu:          { type: mongoose.Schema.Types.ObjectId, ref: 'Menu' },
  date_reservation: { type: Date, required: true, default: Date.now },
  date_repas:       { type: Date, required: true },
  statut:           { type: String, enum: Object.values(StatutResaEnum), default: StatutResaEnum.EN_ATTENTE },
  heure_limite:     { type: String, match: /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/ },
  prix_total:       { type: Number, required: true, min: 0 },
  quantite:         { type: Number, default: 1, min: 1 },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

reservationSchema.methods.valider = async function () {
  this.statut = StatutResaEnum.CONFIRMEE;
  await this.save();
  return true;
};

reservationSchema.methods.annuler = async function () {
  if (!this.isAnnulable()) return false;
  this.statut = StatutResaEnum.ANNULEE;
  await this.save();
  return true;
};

reservationSchema.methods.isAnnulable = function () {
  return this.statut === StatutResaEnum.CONFIRMEE || this.statut === StatutResaEnum.EN_ATTENTE;
};

reservationSchema.methods.getStatut = function () {
  return this.statut;
};

reservationSchema.methods.genererQRCode = async function () {
  const crypto = require('crypto');
  const QRCode = require('./QRCode');
  const codeUnique = crypto.randomBytes(32).toString('hex');
  const dateExpiration = new Date();
  dateExpiration.setHours(dateExpiration.getHours() + 24);

  const qrCode = await QRCode.create({
    code_unique: codeUnique,
    date_expiration: dateExpiration,
    id_reservation: this._id,
  });

  return qrCode;
};

reservationSchema.methods.calculerPrixTotal = function () {
  return this.prix_total * this.quantite;
};

module.exports = mongoose.model('Reservation', reservationSchema, 'reservations');
