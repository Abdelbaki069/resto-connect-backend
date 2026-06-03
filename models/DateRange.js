class DateRange {
  constructor(debut, fin) {
    this.debut = new Date(debut);
    this.fin = new Date(fin);
  }

  getDureeJours() {
    const diff = this.fin.getTime() - this.debut.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  contient(date) {
    const d = new Date(date);
    return d >= this.debut && d <= this.fin;
  }

  chevauche(autre) {
    return this.debut <= autre.fin && this.fin >= autre.debut;
  }

  toJSON() {
    return {
      debut: this.debut,
      fin: this.fin,
      dureeJours: this.getDureeJours(),
    };
  }
}

module.exports = DateRange;
