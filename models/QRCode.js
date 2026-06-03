const mongoose = require('mongoose');

const qrCodeSchema = new mongoose.Schema({
  code_unique:      { type: String, required: true, unique: true },
  date_expiration:  { type: Date, required: true },
  utilise:          { type: Boolean, default: false },
  date_utilisation: { type: Date },
  id_reservation:   { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation', required: true },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

qrCodeSchema.methods.generer = function () {
  return this.code_unique;
};

qrCodeSchema.methods.valider = function () {
  if (this.utilise) return false;
  if (this.isExpire()) return false;
  this.utilise = true;
  this.date_utilisation = new Date();
  return true;
};

qrCodeSchema.methods.isExpire = function () {
  return new Date() > this.date_expiration;
};

qrCodeSchema.methods.invalider = function () {
  this.utilise = true;
  this.date_utilisation = new Date();
};

qrCodeSchema.methods.getReservation = function () {
  return mongoose.model('Reservation').findById(this.id_reservation);
};

module.exports = mongoose.model('QRCode', qrCodeSchema, 'qrcodes');
