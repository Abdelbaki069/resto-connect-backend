const Etudiant = require('../models/Etudiant');
const Reservation = require('../models/Reservation');
const Transaction = require('../models/Transaction');
const TableauDeBord = require('../models/TableauDeBord');

const getDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const nb_etudiants = await Etudiant.countDocuments({ statut: 'actif' });

    const nb_reserv_jour = await Reservation.countDocuments({
      date_reservation: { $gte: today, $lt: tomorrow }
    });

    const nb_repas_consommes = await Reservation.countDocuments({
      statut: 'consommee',
      date_repas: { $gte: today, $lt: tomorrow }
    });

    const recettes_jour = await Transaction.aggregate([
      {
        $match: {
          date_transaction: { $gte: today, $lt: tomorrow },
          type: 'paiement_repas'
        }
      },
      { $group: { _id: null, total: { $sum: '$montant' } } }
    ]);

    res.json({
      nb_etudiants,
      nb_reserv_jour,
      nb_repas_consommes,
      recettes_jour: recettes_jour[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getStats = async (req, res) => {
  try {
    const stats = await TableauDeBord.genererStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getFrequentation = async (req, res) => {
  try {
    const { debut, fin } = req.query;
    const data = await TableauDeBord.getFrequentation(debut, fin);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const exporterRapport = async (req, res) => {
  try {
    const { debut, fin } = req.query;
    const rapport = await TableauDeBord.exporterRapport(debut, fin);
    res.json(rapport);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const actualiser = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const bord = await TableauDeBord.findOne({ date_stat: today });
    if (bord) {
      await bord.actualiser();
    } else {
      await TableauDeBord.create({ date_stat: today, date_calcul: new Date() });
    }
    const stats = await TableauDeBord.genererStats();
    res.json({ message: 'Tableau de bord actualisé', stats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const previsionProduction = async (req, res) => {
  try {
    const prevision = await TableauDeBord.previsionProduction();
    res.json(prevision);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getPopularite = async (req, res) => {
  try {
    const { jours = 14 } = req.query;
    const depuis = new Date();
    depuis.setDate(depuis.getDate() - parseInt(jours));
    depuis.setHours(0, 0, 0, 0);

    const Plat = require('../models/Plat');

    const reservationsParPlat = await Reservation.aggregate([
      { $match: { date_reservation: { $gte: depuis } } },
      { $group: { _id: '$id_plat', total: { $sum: 1 } } },
      { $sort: { total: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'plats',
          localField: '_id',
          foreignField: '_id',
          as: 'plat'
        }
      },
      { $unwind: '$plat' },
      { $project: { nom: '$plat.nom', total: 1, _id: 0 } }
    ]);

    const reservationsParJour = await Reservation.aggregate([
      { $match: { date_reservation: { $gte: depuis } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date_reservation' } },
          total: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const reservationsParCategorie = await Reservation.aggregate([
      { $match: { date_reservation: { $gte: depuis } } },
      {
        $lookup: {
          from: 'menus',
          localField: 'id_menu',
          foreignField: '_id',
          as: 'menu'
        }
      },
      { $unwind: { path: '$menu', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$menu.categorie',
          total: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    const reservationsParJourCategorie = await Reservation.aggregate([
      { $match: { date_reservation: { $gte: depuis } } },
      {
        $lookup: {
          from: 'menus',
          localField: 'id_menu',
          foreignField: '_id',
          as: 'menu'
        }
      },
      { $unwind: { path: '$menu', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$date_reservation' } },
            categorie: '$menu.categorie'
          },
          total: { $sum: 1 }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);

    const reservationsParStatut = await Reservation.aggregate([
      { $match: { date_reservation: { $gte: depuis } } },
      { $group: { _id: '$statut', total: { $sum: 1 } } }
    ]);

    const chiffreAffairesParJour = await Transaction.aggregate([
      { $match: { date_transaction: { $gte: depuis }, type: 'paiement_repas' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date_transaction' } },
          total: { $sum: '$montant' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      popularitePlats: reservationsParPlat,
      reservationsParJour,
      reservationsParCategorie,
      reservationsParJourCategorie,
      reservationsParStatut,
      chiffreAffairesParJour,
      periode: { depuis, jours: parseInt(jours) }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getDashboard, getStats, getFrequentation,
  exporterRapport, actualiser, previsionProduction,
  getPopularite,
};
