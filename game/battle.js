window.b = {
    curBattle: null,
    curAction: null,

    Battle: class {
        turnNum = 1;
        //allies = [];
        enemies = [];
        log = [];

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

    startUserAction() {
        this.curAction 
        = new this.Action(window.story.state.mc);
    },

    atkAction(opt) {
        this.clearSelection();
        this.setSelected(opt);
        $("#option-list").html("");

        this.curAction.item = window.p.getWeaponName(this.curAction.actor);
        this.curAction.desc = `attacks with ${this.curAction.item}`;
        this.curAction.dmg = window.p.getWeaponDmg(this.curAction.actor);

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
        this.curAction.dmg = window.p.getAbilDmg(this.curAction.actor, abil);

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
        this.curAction.target = this.curBattle.enemies[i];
        this.curAction.dmg = Math.round(this.curAction.dmg - (this.curAction.target.def/100));

        this.showActionConf();

        //End enemy selection mode
        $(".enemy-card").on("click", null); //set to info later
        $("#enemy-info").removeClass("dim");
        $("#top-section .dimmer").hide();
    },

    endAction() {
        //unshift
        const actLog = this.curAction.actor.name + " " + this.curAction.desc + "! <br/>" + this.curAction.target.name + " took " + this.curAction.dmg + " damage.";
        this.curAction.log.push(actLog);
        showActionDesc(actLog);
    },

    showActionConf() {
        $("#action-desc p").html("Use " + this.curAction.item + " on " + this.curAction.target.name + " for " + this.curAction.dmg + " damage?");
        $("#next-action").show();
    },
    showActionDesc(desc) { $("#action-desc p").html(desc); }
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