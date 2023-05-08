class Enemy extends Combatant {
    type;
    //sprite
    attacks = [];

    constructor(n, t, hp, d, atk, a) {
        super(n, hp, d, atk);
        this.type = t;
        this.attacks = a;
    }
}

let testEnemy = new Enemy(
    "Small Slime",
    "Slime",
    15, //hp
    3, //def
    5, //atk
    [enemyAtks.quickHit]
);
