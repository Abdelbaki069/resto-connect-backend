const mongoose = require('mongoose');
const { CategorieMenuEnum } = require('./enums');

const menuSchema = new mongoose.Schema({
  date:               { type: Date, required: true },
  categorie:          { type: String, enum: Object.values(CategorieMenuEnum), required: true },
  description:        { type: String },
  date_disponibilite: { type: Date },
  actif:              { type: Boolean, default: true },
  plats:              [{ type: mongoose.Schema.Types.ObjectId, ref: 'Plat' }],
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

menuSchema.methods.getPlats = function () {
  return mongoose.model('Plat').find({ _id: { $in: this.plats } });
};

menuSchema.methods.ajouterPlat = async function (p) {
  if (!this.plats.includes(p._id)) {
    this.plats.push(p._id);
    await this.save();
  }
};

menuSchema.methods.retirerPlat = async function (id) {
  this.plats = this.plats.filter(pId => pId.toString() !== id.toString());
  await this.save();
};

menuSchema.methods.isDisponible = function () {
  if (!this.actif) return false;
  if (!this.date_disponibilite) return true;
  return new Date() >= this.date_disponibilite;
};

menuSchema.methods.modifier = async function (modifications) {
  const champsAutorises = ['date', 'categorie', 'description', 'date_disponibilite', 'plats', 'actif'];
  champsAutorises.forEach(champ => {
    if (modifications[champ] !== undefined) this[champ] = modifications[champ];
  });
  await this.save();
  return this;
};

menuSchema.methods.calculerPrixMoyen = async function () {
  const plats = await mongoose.model('Plat').find({ _id: { $in: this.plats } });
  if (plats.length === 0) return 0;
  const total = plats.reduce((sum, p) => sum + p.prix, 0);
  return total / plats.length;
};

module.exports = mongoose.model('Menu', menuSchema, 'menus');
