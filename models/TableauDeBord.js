const mongoose = require('mongoose');
const DateRange = require('./DateRange');

const tableauDeBordSchema = new mongoose.Schema({
  date_stat:           { type: Date, required: true, unique: true },
  nb_etudiants:        { type: Number, default: 0, min: 0 },
  nb_reserv_jour:      { type: Number, default: 0, min: 0 },
  nb_repas_consommes:  { type: Number, default: 0, min: 0 },
  chiffre_affaires:    { type: Number, default: 0, min: 0 },
  periode_stats_debut: { type: Date },
  periode_stats_fin:   { type: Date },
  date_calcul:         { type: Date, default: Date.now },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

tableauDeBordSchema.statics.genererStats = async function (debut, fin) {
  const Etudiant = require('./Etudiant');
  const Reservation = require('./Reservation');

  const matchDate = {};
  if (debut || fin) {
    matchDate.date_reservation = {};
    if (debut) matchDate.date_reservation.$gte = new Date(debut);
    if (fin) matchDate.date_reservation.$lte = new Date(fin);
  }

  const [nbEtudiants, reservationsData] = await Promise.all([
    Etudiant.countDocuments({ statut: 'actif' }),
    Reservation.aggregate([
      { $match: matchDate },
      {
        $group: {
          _id: null,
          totalReservations: { $sum: 1 },
          totalConsomme: { $sum: { $cond: [{ $eq: ['$statut', 'consommee'] }, 1, 0] } },
          revenu: { $sum: '$prix_total' },
        }
      }
    ]),
  ]);

  return {
    nbEtudiants,
    nbReservations: reservationsData[0]?.totalReservations || 0,
    nbConsomme: reservationsData[0]?.totalConsomme || 0,
    chiffreAffaires: reservationsData[0]?.revenu || 0,
  };
};

tableauDeBordSchema.statics.getFrequentation = async function (debut, fin) {
  const Reservation = require('./Reservation');

  const match = { date_repas: {} };
  if (debut) match.date_repas.$gte = new Date(debut);
  if (fin) match.date_repas.$lte = new Date(fin);

  return Reservation.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date_repas' } },
        count: { $sum: 1 },
      }
    },
    { $sort: { _id: 1 } },
  ]);
};

tableauDeBordSchema.methods.exporterRapport = async function () {
  const stats = await this.constructor.genererStats(
    this.periode_stats_debut, this.periode_stats_fin
  );
  const frequentation = await this.constructor.getFrequentation(
    this.periode_stats_debut, this.periode_stats_fin
  );
  return { stats, frequentation, exporteLe: new Date() };
};

tableauDeBordSchema.methods.actualiser = async function () {
  const stats = await this.constructor.genererStats();
  this.nb_etudiants = stats.nbEtudiants;
  this.nb_reserv_jour = stats.nbReservations;
  this.nb_repas_consommes = stats.nbConsomme;
  this.chiffre_affaires = stats.chiffreAffaires;
  this.date_calcul = new Date();
  await this.save();
  return this;
};

tableauDeBordSchema.statics.previsionProduction = async function () {
  const Reservation = require('./Reservation');
  const aujourdHui = new Date();
  aujourdHui.setHours(0, 0, 0, 0);
  const semaineProchaine = new Date(aujourdHui);
  semaineProchaine.setDate(semaineProchaine.getDate() + 7);

  const historique = await Reservation.aggregate([
    { $match: { date_repas: { $gte: aujourdHui } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date_repas' } },
        count: { $sum: 1 },
      }
    },
    { $sort: { _id: 1 } },
  ]);

  const moyenne = historique.length > 0
    ? historique.reduce((acc, j) => acc + j.count, 0) / historique.length
    : 0;

  return {
    prevision: Math.round(moyenne * 1.1),
    historique,
    periode: { debut: aujourdHui, fin: semaineProchaine },
  };
};

module.exports = mongoose.model('TableauDeBord', tableauDeBordSchema, 'tableau_de_bord');
