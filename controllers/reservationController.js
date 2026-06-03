const Reservation = require('../models/Reservation');
const Etudiant = require('../models/Etudiant');
const Plat = require('../models/Plat');
const Menu = require('../models/Menu');
const Transaction = require('../models/Transaction');
const TableauDeBord = require('../models/TableauDeBord');
const QRCode = require('../models/QRCode');
const QRCodeLib = require('qrcode');

const creerReservation = async (req, res) => {
  try {
    const { id_plat, date_repas } = req.body;

    const plat = await Plat.findById(id_plat);
    if (!plat) return res.status(404).json({ message: 'Plat non trouvé' });
    if (!plat.isDisponible()) return res.status(400).json({ message: 'Plat non disponible' });

    const menu = await Menu.findOne({ plats: id_plat });
    if (!menu) return res.status(400).json({ message: 'Aucun menu disponible pour ce plat' });

    const etudiant = await Etudiant.findById(req.utilisateur.id);
    if (!etudiant) return res.status(404).json({ message: 'Étudiant non trouvé' });
    if (!etudiant.isSoldeOk(plat.prix)) return res.status(400).json({ message: 'Solde insuffisant' });

    const reservation = await Reservation.create({
      id_etudiant: etudiant._id,
      id_plat: plat._id,
      id_menu: menu._id,
      date_reservation: new Date(),
      date_repas,
      statut: 'confirmee',
      prix_total: plat.prix,
      quantite: 1,
    });

    const qrCode = await reservation.genererQRCode();

    etudiant.solde -= plat.prix;
    await etudiant.save();

    await Transaction.create({
      id_etudiant: etudiant._id,
      id_reservation: reservation._id,
      montant: plat.prix,
      type: 'paiement_repas',
      description: `Réservation: ${plat.nom}`,
      solde_apres: etudiant.solde,
      date_transaction: new Date(),
    });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await TableauDeBord.findOneAndUpdate(
      { date_stat: today },
      { $inc: { nb_reserv_jour: 1, chiffre_affaires: plat.prix } },
      { upsert: true }
    );

    const qrImage = await QRCodeLib.toDataURL(qrCode.code_unique);

    res.status(201).json({ reservation, qrImage, code_unique: qrCode.code_unique });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMesReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ id_etudiant: req.utilisateur.id })
      .populate('id_plat', 'nom prix categorie')
      .populate('id_menu', 'categorie date')
      .sort({ date_reservation: -1 });
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const annulerReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ message: 'Réservation non trouvée' });
    if (reservation.id_etudiant.toString() !== req.utilisateur.id)
      return res.status(403).json({ message: 'Non autorisé' });

    const annulee = await reservation.annuler();
    if (!annulee) return res.status(400).json({ message: 'Réservation ne peut pas être annulée' });

    const etudiant = await Etudiant.findById(req.utilisateur.id);
    etudiant.solde += reservation.prix_total;
    await etudiant.save();

    await Transaction.create({
      id_etudiant: etudiant._id,
      id_reservation: reservation._id,
      montant: reservation.prix_total,
      type: 'remboursement',
      description: 'Annulation de réservation',
      solde_apres: etudiant.solde,
      date_transaction: new Date(),
    });
    res.json({ message: 'Réservation annulée et solde remboursé' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const validerQR = async (req, res) => {
  try {
    const { code_unique } = req.body;

    const qrCode = await QRCode.findOne({ code_unique }).populate('id_reservation');
    if (!qrCode) return res.status(404).json({ message: 'QR Code invalide' });
    if (qrCode.utilise) return res.status(400).json({ message: 'QR Code déjà utilisé' });
    if (qrCode.isExpire()) return res.status(400).json({ message: 'QR Code expiré' });

    const reservation = await Reservation.findById(qrCode.id_reservation)
      .populate('id_etudiant', 'nom prenom numero_etudiant')
      .populate('id_plat', 'nom prix');

    if (!reservation) return res.status(404).json({ message: 'Réservation non trouvée' });
    if (reservation.statut !== 'confirmee') return res.status(400).json({ message: 'Réservation non valide' });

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

const getQRCode = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ message: 'Réservation non trouvée' });

    let qrCode = await QRCode.findOne({ id_reservation: reservation._id });
    if (!qrCode) {
      qrCode = await reservation.genererQRCode();
    }

    const qrImage = await QRCodeLib.toDataURL(qrCode.code_unique);

    res.json({ qrCode: { ...qrCode.toObject(), image: qrImage } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { creerReservation, getMesReservations, annulerReservation, validerQR, getQRCode };
