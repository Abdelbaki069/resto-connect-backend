const RoleEnum = Object.freeze({
  ADMINISTRATEUR: 'administrateur',
  GESTIONNAIRE: 'gestionnaire',
  ETUDIANT: 'etudiant'
});

const StatutEtudiantEnum = Object.freeze({
  ACTIF: 'actif',
  INACTIF: 'inactif',
  SUSPENDU: 'suspendu'
});

const StatutResaEnum = Object.freeze({
  EN_ATTENTE: 'en_attente',
  CONFIRMEE: 'confirmee',
  ANNULEE: 'annulee',
  CONSOMMEE: 'consommee',
  EXPIREE: 'expiree'
});

const TypeTransacEnum = Object.freeze({
  RECHARGEMENT: 'rechargement',
  PAIEMENT_REPAS: 'paiement_repas',
  REMBOURSEMENT: 'remboursement',
  ANNULATION: 'annulation'
});

const CategorieMenuEnum = Object.freeze({
  PETIT_DEJEUNER: 'petit_dejeuner',
  DEJEUNER: 'dejeuner',
  DINER: 'diner',
  COLLATION: 'collation'
});

module.exports = {
  RoleEnum,
  StatutEtudiantEnum,
  StatutResaEnum,
  TypeTransacEnum,
  CategorieMenuEnum
};
