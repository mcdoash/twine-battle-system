window.e = {
        Enemy: class extends Combatant {
        type;
        sprite = ""; //implement later
        attacks = [];

        constructor(n, t, hp, d, atk, a) {
            super(n, hp, d, atk);
            this.type = t;
            this.attacks = a;
        }
    },
    // Enemy attacks
    enemyAtks: {
        quickHit: {
            desc: "uses quick attack",
            dmg: 1,
        },
        regHit: {
            desc: "attacks",
            dmg: 2,
        },
        heavyHit: {
            desc: "uses heavy hit",
            dmg: 3,
        }
    },

    attack(e) {
        //random for now
        const a = Math.floor(Math.random() * e.attacks.length);
        return {
            desc: e.attacks[a].desc,
            dmg: e.attacks[a].dmg * e.atk
        };
    }
}
