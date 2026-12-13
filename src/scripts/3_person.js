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

  addAbility(psn, a) {
    //check if already exists (id??)
    psn.abilities.push(a);
  },


  getWeaponName(psn) { return psn.eqpWeapon.name; },
  getWeaponDmg(psn) { return psn.eqpWeapon.dmg * psn.atk[psn.eqpWeapon.stat]; },//(baseDmg * buff[ATK])

  getAbilPow(psn, a) { return a.pow * psn.atk[a.stat]; },

  getSpPer(psn) { return 100 * (psn.curSp/psn.maxSp); },
  useSP(psn, sp) {
    psn.curSp -= sp;
    if(psn.curSp < 0) psn.curSp = 0; //this should not happen
  },
  regainSP(psn, amt = psn.spRate) {
    psn.curSp = Math.round(psn.curSp + amt);
    if(psn.curSp > psn.maxSp) psn.curSp = psn.maxSp;
  },

  /* NPC battle functions */

  /* Decide which action to take
   * for now either use random ability if enough sp for it or attack
  */
  action(psn) {
    if(p.getSpPer(psn) > 30) {
      const abil = p.randAbil(psn);
      if(abil != "none") {
        return {type: "ability", abil: abil};
      }
    }
    return {type: "attack"};
  },
  randAbil(psn) {
    const i = Math.floor(Math.random() * psn.abilities.length);
    if(psn.curSp < psn.abilities[i]) return "none";
    else return i;
  }
}


/* MC creation form */
Story.events.on("new-char", (e) => {
  const n = e.target["name"].value;
  const c = e.target["class"].value;

  //using default stats per class
  s.mc = new Person(n, c);

  //test abilities
  p.addAbility(s.mc, abils.hugeOne);
  p.addAbility(s.mc, abils.quickHeal);

  e.preventDefault();
  Story.show("Start");
});
