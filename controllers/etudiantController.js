const Etudiant = require('../models/Etudiant');
const Transaction = require('../models/Transaction');
const Menu = require('../models/Menu');
const Reservation = require('../models/Reservation');
const getProfil = async (req, res) => {
  try {
    const etudiant = await Etudiant.findById(req.utilisateur.id).select('-mot_de_passe');
    if (!etudiant) return res.status(404).json({ message: 'Étudiant non trouvé' });
    res.json(etudiant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const modifierProfil = async (req, res) => {
  try {
    const etudiant = await Etudiant.findById(req.utilisateur.id);
    if (!etudiant) return res.status(404).json({ message: 'Étudiant non trouvé' });
    const misAJour = await etudiant.modifierProfil(req.body);
    const { mot_de_passe, ...profil } = misAJour.toObject();
    res.json({ message: 'Profil mis à jour', utilisateur: profil });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const consulterSolde = async (req, res) => {
  try {
    const etudiant = await Etudiant.findById(req.utilisateur.id).select('solde');
    if (!etudiant) return res.status(404).json({ message: 'Étudiant non trouvé' });
    res.json({ solde: etudiant.solde });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const consulterMenu = async (req, res) => {
  try {
    const menus = await Menu.find().populate('plats');
    res.json(menus);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const consulterHistorique = async (req, res) => {
  try {
    const transactions = await Transaction.find({ id_etudiant: req.utilisateur.id })
      .sort({ date_transaction: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const afficherQRCode = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.reservationId)
      .populate('id_plat', 'nom prix');
    if (!reservation) return res.status(404).json({ message: 'Réservation non trouvée' });

    const QRCodeModel = require('../models/QRCode');
    const qrCode = await QRCodeModel.findOne({ id_reservation: reservation._id });

    const QRCodeLib = require('qrcode');
    const qrImage = await QRCodeLib.toDataURL(qrCode?.code_unique || reservation._id.toString());

    res.json({ qrImage, code: qrCode?.code_unique });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
module.exports = {
  getProfil, modifierProfil, consulterSolde,
  consulterMenu, consulterHistorique, afficherQRCode,
};
