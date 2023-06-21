class Combatant {
  name;
  maxHp; 
  curHp;
  def;
  atk;

  constructor(n, h, d, a) {
    this.name = n;
    this.maxHp = this.curHp = validStats(h);
    this.def = validStats(d);
    this.atk = validStats(a);
  }
}

//ensure stats are within valid range
function validStats(s) {
    if(s < 0) s = 0;
    if(s > 100) s = 100;
    return s;
}

let c = {
    getHealthPer(c) { return 100 * (c.curHp/c.maxHp); },

    calcDamage(c, baseDmg) {
        let dmg = baseDmg - c.def; //for now
        if(dmg < 0) dmg = 0;
        return dmg;
    },
    takeDamage(c, dmg) {
        c.curHp -= dmg;
        if(c.curHp < 0) c.curHp = 0;
    },
    isDead(c) {
        if(c.curHp == 0) return true;
        else return false;
    },
    heal(c, p) {
        c.curHp += p;
        if(c.curHp > c.maxHp) c.curHp = c.maxHp;
    }
}