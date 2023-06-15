/*
 * Class and functions for player/ally characters
*/

window.p = {
    Person: class extends Combatant {
        class;  
        maxSp; 
        curSp;
        spRate;
        abilities = [];
        eqpWeapon;

        constructor(n, c, hp, sp, d, a) {
            super(n, hp, d, a);
            this.class = c;
            this.maxSp = this.curSp = sp;
            this.spRate = sp/10; //10% for now
            this.abilities = p.setDefaultAbils(this.class);
            this.eqpWeapon = p.setDefaultWeapon(this.class);
        }
    },

    newChar(e) {
        const n = e.target["name"].value;
        const c = e.target["class"].value;

        //set default stats per class
        let s = {};
        if(c == "Warrior") {
            window.story.state.mc = new p.Person(n, c, 30, 15, 1, [5, 2, 1]);
        }
        else if(c == "Rouge") {
            window.story.state.mc = new p.Person(n, c, 25, 25, 1, [2, 5, 1]);
        }
        else if(c == "Mage") {
            window.story.state.mc = new p.Person(n, c, 20, 35, 1, [1, 2, 5]);
        }

        e.preventDefault();
        window.story.show("Show Player Data");
    },
    
    //return a list of all stats
    printStats(p) {
        return `<b>maxHp:</b> ${p.maxHp}<br/>
                <b>maxSP:</b> ${p.maxSp}<br/>
                <b>DEF:</b> ${p.def}<br/>
                <b>STR:</b> ${p.atk[STR]}<br/>
                <b>DEX:</b> ${p.atk[DEX]}<br/>
                <b>MAG:</b> ${p.atk[MAG]}<br/>`;
    },

    setDefaultAbils(pClass) {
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
    addAbility(p, a) {
        //check if already exists (id??)
        p.abilities.push(a);
    },
    printAbils(p) {
        let abil = "<ul>"
        p.abilities.forEach(a => {
            abil += "<li>" + a.name + "</li>";
        });
        return abil += "</ul>";
    },

    setDefaultWeapon(pClass) {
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


    getWeaponName(p) { return p.eqpWeapon.name; },
    getWeaponDmg(p) { return p.eqpWeapon.dmg * p.atk[p.eqpWeapon.stat]; },

    getAbilDmg(p, a) { return a.dmg * p.atk[a.stat]; },

    getSpPer(p) { return 100 * (p.curSp/p.maxSp); },
    useSP(p, sp) {
        p.curSp -= sp;
        if(p.curSp < 0) p.curSp = 0; //this should not happen
    },
    regainSP(p) { 
        p.curSp = Math.round(p.curSp + p.spRate);
        if(p.curSp > p.maxSp) p.curSp = p.maxSp;
    }
} 
