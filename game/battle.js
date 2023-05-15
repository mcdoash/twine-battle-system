const ALLY = 0, ENEMY = 1;

window.b = {
    curBattle: null,
    curAction: null,

    Battle: class {
        turnNum = 0;
        curPhase;
        actionNum;
        //allies = [];
        enemies = [];
        log = [];
        endPassage;

        constructor(p) { this.endPassage = p; }
        addEnemy(e) { this.enemies.push(e); }
    },

    Action: class {
        actor; //who's doing the action
        item; //abil, weapon, etc
        desc;
        target;
        dmg;

        constructor(a) { this.actor = a; }
    },

    startBattle() {
        this.curBattle.curPhase = ALLY; //for now

        //wait for current passage to load before changing
        setTimeout(() => story.show("Battle"), 150);
        setTimeout(() => this.nextTurn(), 150);
    },
    nextTurn() {
        this.curBattle.turnNum++;
        $("header h1").html("Turn " + this.curBattle.turnNum);
        const turnTitle = $("<div>").addClass("heading").text("Turn " + this.curBattle.turnNum);
        this.curBattle.log.push(turnTitle);
        $("#battle-log").ready(() => {
            $("#battle-log").append(turnTitle);
        });
        

        //for now: start turn -> ally phase -> enemy phase -> end turn
        $("header h2").html("Ally Phase");
        this.startUserAction();
        //this.startEnemyPhase();
    },
    startUserAction() {
        $("header h3, #action-title").html("Your Action");
        renderToSelector("#action-info div", "Battle-PlayerAction");
        
        this.curAction 
        = new this.Action(story.state.mc);
    },
    endUserAction() {
        this.clearSelection();
        this.createLog();
        
        //remove damage and check if dead
        c.takeDamage(this.curBattle.enemies[this.curAction.target], this.curAction.dmg);

        if(c.isDead(this.curBattle.enemies[this.curAction.target])) {
            this.enemyDeath(this.curAction.target);
        }
        else {
            //update health bar
            $("#enemy-info #" + this.curAction.target + " .bar").css("width", c.getHealthPer(this.curBattle.enemies[this.curAction.target]) + "%");
        }
        this.startEnemyPhase();
    },
    startEnemyPhase() {
        this.curBattle.curPhase = ENEMY;
        $("header h2").html("Enemy Phase");
        this.curBattle.actionNum = 0;
        this.enemyAction(this.curBattle.actionNum);
    },
    endEnemyAction() {
        this.createLog();

        if(c.isDead(story.state.mc)) {
            this.playerDeath();
        }
        else { //continue battle
            this.curBattle.actionNum++;
            if(this.curBattle.actionNum < this.curBattle.enemies.length) {
                this.enemyAction(this.curBattle.actionNum);
            } else this.endBattle(); //for now
        }
    },
    endBattle() {
        story.show(this.curBattle.endPassage);
    },

    createLog() {
        let targetName;
        if(this.curBattle.curPhase == ENEMY) {
            targetName = story.state.mc.name;
        }
        else if(this.curBattle.curPhase == ALLY) {
            targetName = this.curBattle.enemies[this.curAction.target].name;
        }

        const actDesc = "<div>" + this.curAction.actor.name + " " + this.curAction.desc + "!<br/>" + targetName + " takes " + this.curAction.dmg + " damage.</div>";
        this.curBattle.log.push(actDesc);
        $("#battle-log").append(actDesc);
    },
    async enemyDeath(i) {
        const log = "<div>" + this.curBattle.enemies[i].name + " perishes!</div>";
        this.curBattle.log.push(log);
        $("#battle-log").append(log);

        const waitPopup = new Promise((resolve) => {
            window.setup.popup("You defeated " + this.curBattle.enemies[i].name + "!");
        
            $("#modal-bg").click((e) => {
            if(e.target == $("#modal-bg")[0])
                resolve(window.setup.hidePopup());
            });
            $("#modal-bg button").click(() => {
                resolve(window.setup.hidePopup());
            });
        });
        await waitPopup;
        console.log("done!");

        this.curBattle.enemies.splice(this.curAction.target, 1); //remove
        renderToSelector("#enemy-info", "Battle-Enemies"); //update
    },
    playerDeath() {
        //simple for now
        setup.popup("Your HP dropped to zero!");
        story.show("Game Over");
    },

    atkAction(opt) {
        this.clearSelection();
        this.setSelected(opt);
        $("#option-list").html("");

        this.curAction.item = p.getWeaponName(this.curAction.actor);
        this.curAction.desc = `attacks with ${this.curAction.item}`;
        this.curAction.dmg = p.getWeaponDmg(this.curAction.actor);

        this.setupEnemySel();
    },
    abilAction(opt) {
        this.clearSelection();
        this.setSelected(opt);
        renderToSelector("#option-list", "Battle-Abilities");
    },
    setAbil(a, i) {
        this.clearSelection();
        $(a).addClass("selected");
        $("#use-abil").addClass("selected");

        const abil = this.curAction.actor.abilities[i];
        this.curAction.item = abil.name;
        this.curAction.desc = `uses ${this.curAction.item}`;
        this.curAction.dmg = p.getAbilDmg(this.curAction.actor, abil);

        this.setupEnemySel();
    },
    setSelected(opt) { $(opt).addClass("selected"); },
    clearSelection() {
        //clear selection items
        $(".action-opt").removeClass("selected");
        $(".enemy-card").removeClass("selected");
    },

    setupEnemySel() {
        $(".enemy-card").on("click", function(e) {
            b.selectEnemy($(this).attr("id"));
            $(this).addClass("selected");
        });

        $("#enemy-info").addClass("dim");
        $("#top-section .dimmer").show();
    },
    selectEnemy(i) {
        this.curAction.target = i;
        this.curAction.dmg = Math.round(this.curAction.dmg - (this.curBattle.enemies[i].def/100));

        this.showActionConf();

        //End enemy selection mode
        $(".enemy-card").on("click", null); //set to info later
        $("#enemy-info").removeClass("dim");
        $("#top-section .dimmer").hide();
    },

    showActionConf() {
        $("#action-desc p").html("Use " + this.curAction.item + " on " + this.curBattle.enemies[this.curAction.target].name + " for " + this.curAction.dmg + " damage?");
        $("#next-action").show();
    },
    showActionDesc(desc) { $("#action-desc p").html(desc); },

    enemyAction(i) {
        $("header h3, #action-title").html(this.curBattle.enemies[i].name + "'s Action");
        renderToSelector("#action-info div", "Battle-EnemyAction");
        this.curAction 
        = new this.Action(this.curBattle.enemies[i]);

        //tests
        this.curAction.item = "club";
        this.curAction.desc = `attacks with ${this.curAction.item}`;
        this.curAction.dmg = 20;

        c.takeDamage(story.state.mc, this.curAction.dmg);

        //update health bar
        $("#player-info #current-hp .bar").css("width", c.getHealthPer(story.state.mc) + "%");

        $("#action-desc p:first-child").html(this.curBattle.enemies[i].name + " attacks " + story.state.mc.name + " with " + this.curAction.item + "!");
        $("#action-desc p:last-child").html(story.state.mc.name + " takes " + this.curAction.dmg + " damage!");
    }
}