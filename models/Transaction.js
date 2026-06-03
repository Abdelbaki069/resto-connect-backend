const mongoose = require('mongoose');
const { TypeTransacEnum } = require('./enums');

const transactionSchema = new mongoose.Schema({
  id_etudiant:      { type: mongoose.Schema.Types.ObjectId, ref: 'Etudiant', required: true },
  id_reservation:   { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation' },
  montant:           { type: Number, required: true },
  type:              { type: String, enum: Object.values(TypeTransacEnum), required: true },
  date_transaction:  { type: Date, required: true, default: Date.now },
  description:       { type: String },
  solde_apres:       { type: Number, required: true },
  reference:         { type: String, unique: true, sparse: true },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

transactionSchema.methods.crediter = async function () {
  const Etudiant = require('./Etudiant');
  const etudiant = await Etudiant.findById(this.id_etudiant);
  if (!etudiant) throw new Error('Étudiant non trouvé');
  etudiant.solde += this.montant;
  await etudiant.save();
  this.solde_apres = etudiant.solde;
  await this.save();
};

transactionSchema.methods.debiter = async function () {
  const Etudiant = require('./Etudiant');
  const etudiant = await Etudiant.findById(this.id_etudiant);
  if (!etudiant) throw new Error('Étudiant non trouvé');
  if (etudiant.solde < this.montant) throw new Error('Solde insuffisant');
  etudiant.solde -= this.montant;
  await etudiant.save();
  this.solde_apres = etudiant.solde;
  await this.save();
};

transactionSchema.statics.crediter = async function (idEtudiant, montant, description) {
  const Etudiant = require('./Etudiant');
  const etudiant = await Etudiant.findById(idEtudiant);
  if (!etudiant) throw new Error('Étudiant non trouvé');

  etudiant.solde += montant;
  await etudiant.save();

  return this.create({
    id_etudiant: idEtudiant,
    montant,
    type: TypeTransacEnum.RECHARGEMENT,
    description: description || 'Recharge de solde',
    solde_apres: etudiant.solde,
    date_transaction: new Date(),
  });
};

transactionSchema.statics.debiter = async function (idEtudiant, montant, description, idReservation) {
  const Etudiant = require('./Etudiant');
  const etudiant = await Etudiant.findById(idEtudiant);
  if (!etudiant) throw new Error('Étudiant non trouvé');
  if (etudiant.solde < montant) throw new Error('Solde insuffisant');

  etudiant.solde -= montant;
  await etudiant.save();

  return this.create({
    id_etudiant: idEtudiant,
    id_reservation: idReservation,
    montant,
    type: TypeTransacEnum.PAIEMENT_REPAS,
    description: description || 'Paiement repas',
    solde_apres: etudiant.solde,
    date_transaction: new Date(),
  });
};

transactionSchema.methods.getDetail = function () {
  return {
    id: this._id,
    montant: this.montant,
    type: this.type,
    date: this.date_transaction,
    description: this.description,
    soldeApres: this.solde_apres,
  };
};

transactionSchema.methods.annuler = async function () {
  if (!this.isAnnulable()) throw new Error('Transaction non annulable');
  if (this.type === TypeTransacEnum.PAIEMENT_REPAS || this.type === TypeTransacEnum.DEBIT) {
    const Etudiant = require('./Etudiant');
    const etudiant = await Etudiant.findById(this.id_etudiant);
    if (etudiant) {
      etudiant.solde += this.montant;
      await etudiant.save();
    }
  }
  this.type = TypeTransacEnum.ANNULATION;
  await this.save();
};

transactionSchema.methods.isAnnulable = function () {
  return this.type === TypeTransacEnum.PAIEMENT_REPAS || this.type === TypeTransacEnum.DEBIT;
};

module.exports = mongoose.model('Transaction', transactionSchema, 'transactions');
