//buffs
const DEF = 0, ATK = 1; //etc

class Combatant {
  name;
  maxHp; 
  curHp;
  def;
  atk;
  buff = [];

  constructor(n, h, d, a) {
    this.name = n;
    this.maxHp = this.curHp = validStats(h);
    this.def = validStats(d);
    this.atk = validStats(a);

    for (let i=0; i<2; i++) {
        this.buff[i] = {pow: 1, cool: 0}
    }
    /*this.buff = new Array(2);
    this.buff.forEach(b => b = {pow: 1, cool: 0});**/
  }
}

//ensure stats are within valid range
function validStats(s) {
    if(s < 0) s = 0;
    if(s > 100) s = 100;
    return s;
}
//(baseDmg * buff[ATK])
let c = {
    getHealthPer(c) { return 100 * (c.curHp/c.maxHp); },

    calcDamage(c, baseDmg) {
        let dmg = baseDmg - (c.def * c.buff[DEF].pow); //for now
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
    },
    addBuff(c, buff) {
        if(buff === "def+") {
            c.buff[DEF] = {pow: 2, cool: 1};
        }
    },
    cooldown(c) {
        c.buff.filter(b => b.cool > 0)
              .forEach(b => {
                b.cool--;
                if(b.cool == 0) b.pow = 1; //reset
              });
    }
}