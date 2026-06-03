const Utilisateur = require('../models/User');
const Etudiant = require('../models/Etudiant');
const Administrateur = require('../models/Administrateur');
const TableauDeBord = require('../models/TableauDeBord');
const Transaction = require('../models/Transaction');
const QRCode = require('../models/QRCode');
const Reservation = require('../models/Reservation');
const { StatutEtudiantEnum } = require('../models/enums');

const getEtudiants = async (req, res) => {
  try {
    const etudiants = await Etudiant.find().select('-mot_de_passe');
    res.json(etudiants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getUtilisateur = async (req, res) => {
  try {
    const utilisateur = await Utilisateur.findById(req.params.id).select('-mot_de_passe');
    if (!utilisateur) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    res.json(utilisateur);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const gererUtilisateur = async (req, res) => {
  try {
    const { action } = req.body;
    const utilisateur = await Utilisateur.findById(req.params.id);
    if (!utilisateur) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    res.json({ message: `Action ${action} sur ${utilisateur.email}`, utilisateur });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const activerCompte = async (req, res) => {
  try {
    const etudiant = await Etudiant.findById(req.params.id);
    if (!etudiant) return res.status(404).json({ message: 'Étudiant non trouvé' });
    etudiant.statut = StatutEtudiantEnum.ACTIF;
    await etudiant.save();
    res.json({ message: 'Compte activé', etudiant });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const bloquerCompte = async (req, res) => {
  try {
    const etudiant = await Etudiant.findById(req.params.id);
    if (!etudiant) return res.status(404).json({ message: 'Étudiant non trouvé' });
    etudiant.statut = etudiant.statut === StatutEtudiantEnum.SUSPENDU
      ? StatutEtudiantEnum.ACTIF
      : StatutEtudiantEnum.SUSPENDU;
    await etudiant.save();
    res.json({ message: `Compte ${etudiant.statut === StatutEtudiantEnum.ACTIF ? 'activé' : 'suspendu'}`, etudiant });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const rechargerSolde = async (req, res) => {
  try {
    const { montant } = req.body;
    if (!montant || montant <= 0) return res.status(400).json({ message: 'Montant invalide' });

    const etudiant = await Etudiant.findById(req.params.id);
    if (!etudiant) return res.status(404).json({ message: 'Étudiant non trouvé' });

    await Transaction.crediter(etudiant._id, montant, 'Recharge par administrateur');
    const etudiantMisAJour = await Etudiant.findById(etudiant._id);

    res.json({ message: 'Solde rechargé avec succès', solde: etudiantMisAJour.solde });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const scannerQRCode = async (req, res) => {
  try {
    const { code } = req.body;
    const qrCode = await QRCode.findOne({ code_unique: code }).populate('id_reservation');
    if (!qrCode) return res.status(404).json({ message: 'QR Code invalide' });
    res.json({ qrCode, reservation: qrCode.id_reservation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const validerRepas = async (req, res) => {
  try {
    const { qrCode: qrData } = req.body;
    const qrCode = await QRCode.findOne({ code_unique: qrData });
    if (!qrCode) return res.status(404).json({ message: 'QR Code invalide' });
    if (qrCode.utilise) return res.status(400).json({ message: 'QR Code déjà utilisé' });
    if (qrCode.isExpire()) return res.status(400).json({ message: 'QR Code expiré' });

    const reservation = await Reservation.findById(qrCode.id_reservation);
    if (!reservation) return res.status(404).json({ message: 'Réservation non trouvée' });

    qrCode.utilise = true;
    qrCode.date_utilisation = new Date();
    await qrCode.save();

    reservation.statut = 'consommee';
    await reservation.save();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await TableauDeBord.findOneAndUpdate(
      { date_stat: today },
      { $inc: { nb_repas_consommes: 1 } },
      { upsert: true }
    );

    res.json({ message: 'Repas validé avec succès', reservation });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const consulterStats = async (req, res) => {
  try {
    const { debut, fin } = req.query;
    const stats = await TableauDeBord.genererStats(debut, fin);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const consulterTableauDeBord = async (req, res) => {
  try {
    const { debut, fin } = req.query;
    const rapport = await TableauDeBord.exporterRapport(debut, fin);
    res.json(rapport);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getEtudiants, getUtilisateur, gererUtilisateur,
  activerCompte, bloquerCompte, rechargerSolde,
  scannerQRCode, validerRepas, consulterStats, consulterTableauDeBord,
};
