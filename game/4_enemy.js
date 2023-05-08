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
        }
    }
}
