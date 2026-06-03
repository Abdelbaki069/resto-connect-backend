const Plat = require('../models/Plat');
const Menu = require('../models/Menu');

const ajouterPlat = async (req, res) => {
  try {
    const plat = await Plat.create(req.body);
    res.status(201).json(plat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const modifierPlat = async (req, res) => {
  try {
    const plat = await Plat.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!plat) return res.status(404).json({ message: 'Plat non trouvé' });
    res.json(plat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const supprimerPlat = async (req, res) => {
  try {
    const plat = await Plat.findByIdAndDelete(req.params.id);
    if (!plat) return res.status(404).json({ message: 'Plat non trouvé' });
    res.json({ message: 'Plat supprimé avec succès' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const creerMenu = async (req, res) => {
  try {
    const menu = await Menu.create(req.body);
    res.status(201).json(menu);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const modifierMenu = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id);
    if (!menu) return res.status(404).json({ message: 'Menu non trouvé' });
    const misAJour = await menu.modifier(req.body);
    res.json(misAJour);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const supprimerMenu = async (req, res) => {
  try {
    const menu = await Menu.findByIdAndDelete(req.params.id);
    if (!menu) return res.status(404).json({ message: 'Menu non trouvé' });
    res.json({ message: 'Menu supprimé avec succès' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const consulterMenus = async (req, res) => {
  try {
    const menus = await Menu.find().populate('plats');
    res.json(menus);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  ajouterPlat, modifierPlat, supprimerPlat,
  creerMenu, modifierMenu, supprimerMenu, consulterMenus,
};
