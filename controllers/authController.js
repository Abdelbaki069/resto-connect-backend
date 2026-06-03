const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Utilisateur = require('../models/User');
const Etudiant = require('../models/Etudiant');
const Administrateur = require('../models/Administrateur');
const Gestionnaire = require('../models/Gestionnaire');
const { RoleEnum } = require('../models/enums');

const inscrire = async (req, res) => {
  try {
    const { nom, prenom, email, mot_de_passe, role, numero_etudiant, matricule, departement } = req.body;

    const existeDeja = await Utilisateur.findOne({ email });
    if (existeDeja) {
      return res.status(400).json({ message: 'Email déjà utilisé' });
    }

    const sel = await bcrypt.genSalt(10);
    const motDePasseHache = await bcrypt.hash(mot_de_passe, sel);

    const baseData = {
      nom, prenom, email, mot_de_passe: motDePasseHache,
      role: role || RoleEnum.ETUDIANT,
    };

    let utilisateur;
    switch (baseData.role) {
      case RoleEnum.ADMINISTRATEUR:
        utilisateur = await Administrateur.create({ ...baseData, matricule });
        break;
      case RoleEnum.GESTIONNAIRE:
        utilisateur = await Gestionnaire.create({ ...baseData, departement });
        break;
      default:
        utilisateur = await Etudiant.create({
          ...baseData,
          numero_etudiant,
          solde: 0,
          statut: 'actif',
          date_inscription: new Date(),
        });
    }

    const token = jwt.sign(
      { id: utilisateur._id, role: utilisateur.role, type: utilisateur.type },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const utilisateurData = {
      id: utilisateur._id,
      nom: utilisateur.nom,
      prenom: utilisateur.prenom,
      email: utilisateur.email,
      role: utilisateur.role,
    };
    if (utilisateur.numero_etudiant) utilisateurData.numero_etudiant = utilisateur.numero_etudiant;
    if (utilisateur.solde !== undefined) utilisateurData.solde = utilisateur.solde;
    if (utilisateur.departement) utilisateurData.departement = utilisateur.departement;

    res.status(201).json({ token, utilisateur: utilisateurData });
  } catch (err) {
    const details = err.errors
      ? Object.entries(err.errors).map(([k, v]) => `${k}: ${v.message}`).join(', ')
      : err.message;
    res.status(500).json({ message: details });
  }
};

const connecter = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;
    const utilisateur = await Utilisateur.seConnecter(email, mot_de_passe);
    if (!utilisateur) {
      return res.status(400).json({ message: 'Email ou mot de passe incorrect' });
    }
    const token = jwt.sign(
      { id: utilisateur._id, role: utilisateur.role, type: utilisateur.type },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    const utilisateurData = {
      id: utilisateur._id,
      nom: utilisateur.nom,
      prenom: utilisateur.prenom,
      email: utilisateur.email,
      role: utilisateur.role,
    };
    if (utilisateur.numero_etudiant) utilisateurData.numero_etudiant = utilisateur.numero_etudiant;
    if (utilisateur.solde !== undefined) utilisateurData.solde = utilisateur.solde;
    if (utilisateur.departement) utilisateurData.departement = utilisateur.departement;
    res.json({ token, utilisateur: utilisateurData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const motDePasseOublie = async (req, res) => {
  try {
    const { email } = req.body;
    const utilisateur = await Utilisateur.findOne({ email });
    if (!utilisateur) {
      return res.status(404).json({ message: 'Aucun compte trouvé avec cet email' });
    }
    const info = await utilisateur.motDePasseOublie();
    res.json({ message: 'Email de récupération envoyé', email: info });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { inscrire, connecter, motDePasseOublie };
