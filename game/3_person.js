/*
 * Class and functions for player/ally characters
*/

window.p = {
    Person: class {
        name;
        class;
        stats = {
            maxHp: 0, curHp:0,  maxSp: 0, curSp: 0,
            def: 0,
            atk: [0, 0, 0]
        };
        abilities = [];
        eqpWeapon;

        constructor(n, c, s) {
            this.name = n;
            this.class = c;
            this.stats = p.validStats(s);
            this.abilities = p.setDefaultAbils(this.class);
            this.eqpWeapon = p.setDefaultWeapon(this.class);
            console.log(this.eqpWeapon);
        }
    },

    newChar(e) {
        const n = e.target["name"].value;
        const c = e.target["class"].value;

        //set default stats per class
        let s = {};
        if(c == "Warrior") {
            s = {
                maxHp: 50, curHp: 50, maxSp: 25, curSp: 25,
                def: 15,
                atk: [15, 10, 5]
            };
        }
        else if(c == "Rouge") {
            s = {
                maxHp: 40, curHp: 40, maxSp: 35, curSp: 35,
                def: 10,
                atk: [10, 15, 5]
            };

        }
        else if(c == "Mage") {
            s = {
                maxHp: 30, curHp: 30, maxSp: 45, curSp: 45,
                def: 5,
                atk: [5, 10, 15]
            };
        }

        //create player char
        window.story.state.mc = new p.Person(n, c, s);
        e.preventDefault();
        window.story.show("Show Player Data");
    },
    
    //ensure stats are within valid range
    validStats(stats) {
        Object.keys(stats).forEach(s => {
            if(s < 0) s = 0;
            if(s > 100) s = 100;
        });
        return stats;
    },
    //return a list of all stats
    printStats(p) {
        return `<b>maxHp:</b> ${p.stats.maxHp}<br/>
                <b>maxSP:</b> ${p.stats.maxSp}<br/>
                <b>DEF:</b> ${p.stats.def}<br/>
                <b>STR:</b> ${p.stats.atk[STR]}<br/>
                <b>DEX:</b> ${p.stats.atk[DEX]}<br/>
                <b>MAG:</b> ${p.stats.atk[MAG]}<br/>`;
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
    }
} 
