const jwt = require('jsonwebtoken');

const proteger = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Non autorisé, token manquant' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.utilisateur = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token invalide' });
  }
};

const adminSeulement = (req, res, next) => {
  if (req.utilisateur.role !== 'administrateur') {
    return res.status(403).json({ message: 'Accès réservé aux administrateurs' });
  }
  next();
};

const gestionnaireSeulement = (req, res, next) => {
  if (req.utilisateur.role !== 'gestionnaire') {
    return res.status(403).json({ message: 'Accès réservé aux gestionnaires' });
  }
  next();
};

const gestionnaireOuAdmin = (req, res, next) => {
  if (!['administrateur', 'gestionnaire'].includes(req.utilisateur.role)) {
    return res.status(403).json({ message: 'Accès réservé aux administrateurs et gestionnaires' });
  }
  next();
};

module.exports = { proteger, adminSeulement, gestionnaireSeulement, gestionnaireOuAdmin };
