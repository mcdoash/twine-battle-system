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
        baseDmg;
        finalDmg;

        constructor(a) { this.actor = a; }
    },

    /* Main battle flow */
    startBattle() {
        //wait for current passage to load before changing
        setTimeout(() => story.show("Battle"), 150);
        setTimeout(() => this.nextTurn(), 150);
    },
    nextTurn() {
        this.curBattle.turnNum++;
        $("header h1").html("Turn " + this.curBattle.turnNum);

        //add turn heading to log
        const turnTitle = $("<div>").attr("id", "turn-" + this.curBattle.turnNum).addClass("heading").text("Turn " + this.curBattle.turnNum);
        this.curBattle.log.push(turnTitle);

        $("#battle-log").ready(() =>  $("#battle-log").prepend(turnTitle));
        

        //for now: start turn -> ally phase -> enemy phase -> end turn
        this.curBattle.curPhase = ALLY;
        $("header h2").html("Ally Phase");
        this.startUserAction();
    },
    startUserAction() {
        //update SP
        p.regainSP(story.state.mc);
        this.updateSP();

        //show player action menus
        $("header h3, #action-title").html("Your Action");
        renderToSelector("#action-info div", "Battle-PlayerAction");
        
        this.curAction = new this.Action(story.state.mc);
    },
    endUserAction() {
        this.clearSelection();
        this.createLog();

        //reduce SP if ability used
        if(this.curAction.sp != null) {
            p.useSP(story.state.mc, this.curAction.sp);
            this.updateSP();
        }

        //remove damage and check if dead
        c.takeDamage(this.curBattle.enemies[this.curAction.target], this.curAction.finalDmg);

        if(c.isDead(this.curBattle.enemies[this.curAction.target])) {
            this.enemyDeath(this.curAction.target);
        }
        else {
            //update health bar
            $("#enemy-info #" + this.curAction.target + " .bar").css("width", c.getHealthPer(this.curBattle.enemies[this.curAction.target]) + "%");
            $("#enemy-info #" + this.curAction.target + " span:last-child").html(this.curBattle.enemies[this.curAction.target].curHp + '/' + this.curBattle.enemies[this.curAction.target].maxHp);

            this.startEnemyPhase();
        }
    },
    startEnemyPhase() {
        if(this.curBattle.enemies.length == 0)
            this.endBattle(); //all dead
        else {
            b.curBattle.curPhase = ENEMY;
            $("header h2").html("Enemy Phase");
            b.curBattle.actionNum = 0;
            b.enemyAction(b.curBattle.actionNum); //first enemy
        }
    },
    enemyAction(i) {
        //update action headers
        $("header h3, #action-title").html(this.curBattle.enemies[i].name + "'s Action");
        renderToSelector("#action-info div", "Battle-EnemyAction");

        this.curAction = new this.Action(this.curBattle.enemies[i]);

        //create attack
        const atk = e.attack(this.curBattle.enemies[i]);
        this.curAction.desc = atk.desc;
        this.curAction.baseDmg = atk.dmg;
        this.curAction.finalDmg = c.calcDamage(story.state.mc, this.curAction.baseDmg);

        //update player health 
        c.takeDamage(story.state.mc, this.curAction.finalDmg);
        $("#player-info #current-hp .bar").css("width", c.getHealthPer(story.state.mc) + "%");
        $("#current-hp span:last-child").html(story.state.mc.curHp + '/' + story.state.mc.maxHp);

        //show action description
        $("#action-desc p:first-child").html(this.curBattle.enemies[i].name + " " + this.curAction.desc + " " + story.state.mc.name + "!");
        $("#action-desc p:last-child").html(story.state.mc.name + " takes " + this.curAction.finalDmg + " damage!");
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
            } else this.nextTurn(); //all enemy actions done
        }
    },
    endBattle() { //victory
        $("header").html(""); //change to defualt
        story.show(this.curBattle.endPassage);
    },


    //create and display a log entry of current action
    createLog() {
        let targetName, className;
        if(this.curBattle.curPhase == ENEMY) {
            targetName = story.state.mc.name;
            className = "enemy-desc";
        }
        else if(this.curBattle.curPhase == ALLY) {
            targetName = this.curBattle.enemies[this.curAction.target].name;
            className = "ally-desc";
        }

        const actDesc = "<div class='" + className + "'>" + this.curAction.actor.name + " " + this.curAction.desc + "!<br/>" + targetName + " takes " + this.curAction.finalDmg + " damage.</div>";
        this.curBattle.log.push(actDesc);
        $(actDesc).insertAfter("#battle-log .heading#turn-" + this.curBattle.turnNum);
    },
    //update player's sp indicators
    updateSP() {
        $("#player-info #current-sp .bar").css("width", p.getSpPer(story.state.mc) + "%");
        $("#current-sp span:last-child").html(story.state.mc.curSp + '/' + story.state.mc.maxSp);
    },


    /* Death scenes */
    enemyDeath(i) {
        //create log
        const log = "<div class='death-desc'>" + this.curBattle.enemies[i].name + " perishes!</div>";
        this.curBattle.log.push(log);
        $(log).insertAfter("#battle-log .heading#turn-" + this.curBattle.turnNum);

        setup.popup("You defeated " + this.curBattle.enemies[i].name + "!").then(() => this.startEnemyPhase());

        //remove enemy and update view
        this.curBattle.enemies.splice(this.curAction.target, 1); 
        renderToSelector("#enemy-info", "Battle-Enemies");
    },
    playerDeath() {
        //simple for now
        setup.popup("Your HP dropped to zero!").then(() => window.story.show("Game Over"));
    },


    /* Player action */
    //attack ation selected
    atkAction(opt) {
        this.clearSelection();
        this.setSelected(opt);
        $("#option-list").html("");

        //set up action according to eqpt weapon
        this.curAction.item = p.getWeaponName(this.curAction.actor);
        this.curAction.desc = `attacks with ${this.curAction.item}`;
        this.curAction.baseDmg = p.getWeaponDmg(this.curAction.actor);
        this.curAction.sp = null;

        this.setupEnemySel();
    },
    //ability action selected
    abilAction(opt) {
        this.clearSelection();
        this.setSelected(opt);
        $("#dim-battle").show();
        
        $("#option-list").addClass("abil");
        renderToSelector("#option-list", "Battle-Abilities"); //show ability list
    },
    //specific ability selected
    setAbil(a, i) {
        this.clearSelection();
        $(a).addClass("selected");
        $("#use-abil").addClass("selected");

        //set up action 
        const abil = this.curAction.actor.abilities[i];
        this.curAction.item = abil.name;
        this.curAction.desc = `uses ${this.curAction.item}`;
        this.curAction.baseDmg = p.getAbilDmg(this.curAction.actor, abil);
        this.curAction.sp = abil.sp;

        //remove ability styling
        $("#option-list").removeClass("abil");
        $("#dim-battle").hide();
        this.setupEnemySel();
    },

    setSelected(opt) { $(opt).addClass("selected"); },
    //clear selection items
    clearSelection() {
        $(".action-opt").removeClass("selected");
        $(".enemy-card").removeClass("selected");
    },

    setupEnemySel() {
        $(".enemy-card").on("click", function(e) {
            b.selectEnemy($(this).attr("id"));
            $(this).addClass("selected");
        });

        //dim upper and bg
        $("#enemy-info").addClass("dim");
        $("#top-section .dimmer").show().on("click", () => {
            //disable enemy selection & reset
            $(".enemy-card").off("click"); //set to info later
            b.endEnemySel();
            b.clearSelection();
        });
    },
    selectEnemy(i) {
        $(".enemy-card").removeClass("selected");

        //set up prelim action info
        this.curAction.target = i;
        this.curAction.finalDmg = c.calcDamage(this.curBattle.enemies[i], this.curAction.baseDmg);

        this.showActionConf();
        this.endEnemySel();        
    },
    //end enemy selection dimmer
    endEnemySel() {
        $("#enemy-info").removeClass("dim");
        $("#top-section .dimmer").hide().off("click");
    },

    //shoe desc of action and confirm button
    showActionConf() {
        $("#action-desc p").html("Use " + this.curAction.item + " on " + this.curBattle.enemies[this.curAction.target].name + " for " + this.curAction.finalDmg + " damage?");
        $("#next-action").show();
    }
}