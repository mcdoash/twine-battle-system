const ALLY = 0, ENEMY = 1;

window.b = {
    curBattle: null,
    curAction: null,

    Battle: class {
        turnNum = 0;
        curPhase;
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
        
        this.nextTurn();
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
    },
    startUserAction() {
        //make sure everything's loaded then render action info
        setTimeout(() => {
            $("header h3, #turn-title").html("Your Action");
            renderToSelector("#turn-info div", "Battle-PlayerAction");
        }, 150);
        
        this.curAction 
        = new this.Action(story.state.mc);
    },
    endUserAction() {
        this.curBattle.enemies[this.curAction.target].curHp -= this.curAction.dmg; //imp method later

        const actDesc = "<div>" + this.curAction.actor.name + " " + this.curAction.desc + "!</div><div>" + this.curBattle.enemies[this.curAction.target].name + " took " + this.curAction.dmg + " damage.</div>";
        this.curBattle.log.push(actDesc); //unshift
        
        $("#battle-log").append(actDesc);
        this.startEnemyPhase();
    },
    startEnemyPhase() {
        this.curBattle.curPhase = ENEMY;
        $("header h2").html("Enemy Phase");
        this.curBattle.enemies.forEach(e => this.enemyAction(e));
    },
    endBattle() {
        story.show(this.curBattle.endPassage);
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
        $(".turn-opt").removeClass("selected");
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

    enemyAction(e) {
        $("header h3, #turn-title").html(e.name + "'s Action");
        renderToSelector("#turn-info div", "Battle-EnemyAction");
    }
}

/*
//array num + 1 = turn num
turn = {
    //list of all ally actions
    allyPhase = [];
    //list of all enemy actions
    enemyPhase = [];
}
*/