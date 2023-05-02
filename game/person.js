/*
 * Class and functions for player/ally characters
*/

window.p = {
    newChar(e) {
        const n = e.target["name"].value;
        const c = e.target["class"].value;

        //set default stats per class
        let s = {};
        if(c == "Warrior") {
            s = {
                hp: 50, sp: 25,
                def: 15,
                str: 15, dex: 10, mag: 5
            };
        }
        else if(c == "Rouge") {
            s = {
                hp: 40, sp: 35,
                def: 10,
                str: 10, dex: 15, mag: 5
            };

        }
        else if(c == "Mage") {
            s = {
                hp: 30, sp: 45,
                def: 5,
                str: 5, dex: 10, mag: 15
            };
        }

        //create player char
        window.story.state.mc = new p.Person(n, c, s);
        e.preventDefault();
        window.story.show("Show Player Data");
    },

    Person: class {
        name;
        class;
        stats = {
            hp: 0, sp: 0,
            def: 0,
            str: 0, dex: 0, mag: 0
        };
        abilities = [];

        constructor(n, c, s) {
            this.name = n;
            this.class = c;
            this.stats = p.validStats(s);
            this.abilities = p.setDefaultAbils(this.class);
        }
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
        return `<b>HP:</b> ${p.stats.hp}<br/>
                <b>SP:</b> ${p.stats.sp}<br/>
                <b>DEF:</b> ${p.stats.def}<br/>
                <b>STR:</b> ${p.stats.str}<br/>
                <b>DEX:</b> ${p.stats.dex}<br/>
                <b>MAG:</b> ${p.stats.mag}<br/>`;
    },

    setDefaultAbils(pClass) {
        if(pClass == "Warrior") {
            return [window.a.mightyStrike];
        }
        else if(pClass == "Rouge") {
            return [window.a.arrowBarrage];
        }
        else if(pClass == "Mage") {
            return [window.a.fireball];
        }
    },
    printAbils(p) {
        let abil = "<ul>"
        p.abilities.forEach(a => {
            abil += "<li>" + a.name + "</li>";
        });
        return abil += "</ul>";
    }
} 
