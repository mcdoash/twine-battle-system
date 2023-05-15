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
    if(s < 1) s = 1;
    if(s > 100) s = 100;
    return s;
}

window.c = {
    getHealthPer(c) { return 100 * (c.curHp/c.maxHp); },

    takeDamage(c, dmg) {
        c.curHp -= dmg;
        if(c.curHp < 0) c.curHp = 0;
    },
    isDead(c) {
        if(c.curHp == 0) return true;
        else return false;
    }
}