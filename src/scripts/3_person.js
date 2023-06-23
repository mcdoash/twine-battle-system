/*
 * Class and functions for player/ally characters
*/
class Person extends Combatant {
  class;  
  maxSp; 
  curSp;
  spRate;
  abilities = [];
  eqpWeapon;

  constructor(n, c, hp, sp, d, a) {
    //set as default if not given
    const defaults = p.getDefaultStats(c);
    hp = hp || defaults.hp;
    sp = sp || defaults.sp;
    d  = d  || defaults.def;
    a  = a  || defaults.atk;
    
    super(n, hp, d, a);
    this.class = c;
    this.maxSp = this.curSp = sp;
    this.spRate = sp/10; //10% for now
    this.abilities = p.getDefaultAbils(this.class);
    this.eqpWeapon = p.getDefaultWeapon(this.class);
  }
}

const p = {
/* Define defaults for each class */
  getDefaultStats(pClass) {
    if(pClass == "Warrior") {
      return {hp: 30, sp: 15, def: 1, atk: [5, 2, 1]}
    }
    else if(pClass == "Rouge") {
      return {hp: 25, sp: 25, def: 1, atk: [2, 5, 1]}
    }
    else if(pClass == "Mage") {
      return {hp: 20, sp: 35, def: 1, atk: [1, 2, 5]}
    }
  },
  getDefaultAbils(pClass) {
    if(pClass == "Warrior") {
      return [abils.mightyStrike];
    }
    else if(pClass == "Rouge") {
      return [abils.arrowBarrage];
    }
    else if(pClass == "Mage") {
      return [abils.fireball];
    }
  },
  getDefaultWeapon(pClass) {
    if(pClass == "Warrior") {
        return weapons.simpleSword;
    }
    else if(pClass == "Rouge") {
        return weapons.simpleBow;
    }
    else if(pClass == "Mage") {
        return weapons.simpleStaff;
    }
  },

  addAbility(p, a) {
    //check if already exists (id??)
    p.abilities.push(a);
  },


  getWeaponName(p) { return p.eqpWeapon.name; },
  getWeaponDmg(p) { return p.eqpWeapon.dmg * p.atk[p.eqpWeapon.stat]; },//(baseDmg * buff[ATK])

  getAbilPow(p, a) { return a.pow * p.atk[a.stat]; },

  getSpPer(p) { return 100 * (p.curSp/p.maxSp); },
  useSP(p, sp) {
    p.curSp -= sp;
    if(p.curSp < 0) p.curSp = 0; //this should not happen
  },
  regainSP(p, amt = p.spRate) { 
    p.curSp = Math.round(p.curSp + amt);
    if(p.curSp > p.maxSp) p.curSp = p.maxSp;
  },

  randAbil(p) {
    return Math.floor(Math.random() * p.abilities.length);
  }
}


/* MC creation form */
Story.events.on("new-char", (e) => {
  const n = e.target["name"].value;
  const c = e.target["class"].value;

  //using default stats per class
  s.mc = new Person(n, c);

  e.preventDefault();
  Story.show("Show Player Data");
});
