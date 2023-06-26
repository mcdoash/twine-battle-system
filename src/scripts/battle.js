const ALLY = 0, ENEMY = 1;

/* Battle variables */
const b = {
  turnNum: 0,
  curPhase: null,
  actionNum: null,
  //allies: [],
  enemies: [],
  log: [],
  endPassage: null,
  curAction: null,

  Action: class {
    actor; //who's doing the action
    type; //attack, heal, etc.
    item; //abil, weapon, etc
    desc;
    target;
    targetID;
    basePow;
    finalPow;

    constructor(a) { this.actor = a; }

    act() {
      if(this.type == "attack") {
        this.quickDesc = `${this.target.name} takes ${this.finalPow} damage!`;
        return this.attack();
      }
      else if(this.type == "heal") {
        this.quickDesc = `${this.target.name} regains ${this.finalPow} HP!`;
        return this.heal();
      }
      else if(this.type == "sp regain") {
        this.quickDesc = `${this.target.name} regains ${this.finalPow} SP!`;
        return this.regainSP();
      }
      else if(this.type == "defend") {
        this.quickDesc = `Defence up!`;
        return this.defBuff();
      }
    }
    attack() {
      //remove damage and check if dead
      c.takeDamage(this.target, this.finalPow);
      if(c.isDead(this.target)) {
        return "death";
      } else return "injured";
    }
    heal() {
      c.heal(this.target, this.finalPow);
      return "healed";
    }
    regainSP() {
      p.regainSP(this.target, this.finalPow);
      return "regained sp";
    }
    defBuff() {
      c.addBuff(this.target, "def+");
      return "defended";
    }
  },

  /* Battle setup */
  createBattle(end, enemies) {
      b.endPassage = end;
      b.enemies = enemies;
      b.startBattle();
  },
  addEnemy(e) { b.enemies.push(e); },


  /* Main battle flow */
  startBattle() {
    //wait for current passage to load before changing
    setTimeout(() => Story.show("Battle"), 150);
    setTimeout(() => b.nextTurn(), 150);
  },
  nextTurn() {
    b.turnNum++;
    $("header h1").html("Turn " + b.turnNum);

    //add turn heading to log
    const turnTitle = $("<div>").attr("id", "turn-" + b.turnNum).addClass("heading").text("Turn " + b.turnNum);
    b.log.push(turnTitle);

    $("#battle-log").ready(() =>  $("#battle-log").prepend(turnTitle));
    

    //for now: start turn -> ally phase -> enemy phase -> end turn
    b.curPhase = ALLY;
    b.actionNum = 0;
    $("header h2").html("Ally Phase");
    b.startUserAction();
  },
  startUserAction() {
    //update SP
    p.regainSP(s.mc);
    b.updateSP(-1, s.mc);

    s.party.forEach(a => {
      p.regainSP(s.allies[a]);
      b.updateSP(a, s.allies[a]);
    });

    //apply cooldowns
    c.cooldown(s.mc); 
    b.updateBuffs(-1, s.mc);

    s.party.forEach(a => {
      c.cooldown(s.allies[a]); 
      b.updateBuffs(a, s.allies[a]);
    });

    $("header h3, #action-title").html("Your Action");
    $("#player-info").addClass("current-action");
    $("#display action p").text();

    b.showBanner("Ally Phase").then(() => {
      Story.renderPassageToSelector("Battle-PlayerAction", "#action-info");
    });

    b.curAction = new b.Action(s.mc);
  },
  endUserAction() {
    //clear confirmation state
    Story.renderPassageToSelector("Battle-ActionConfirm", "#action-info");
    $("#battle").removeClass("pause");

    b.allyAction(-1);
  },
  allyAction(i) {
    let partyMbr;
    if(i < 0) partyMbr = s.mc;
    else  {
      partyMbr = s.allies[s.party[i]];
      i = s.party[i];
    }

    //reduce SP if ability used
    if(b.curAction.sp != null) {
      p.useSP(partyMbr, b.curAction.sp);
      b.updateSP(i, b.curAction.actor);
    }

    //remove item if used
    if(b.curAction.usedItem) {
      inventory.removeItem(b.curAction.usedItem);
    }

    let result = b.curAction.act();

    //update statuses
    if(result === "injured" || result === "death") {
      b.updateHP("enemy", b.curAction.target, b.curAction.targetID);
    }
    else if(result === "healed") {
      b.updateHP("ally", b.curAction.target, b.curAction.targetID);
    }
    else if(result === "regained sp") {
      b.updateSP(b.curAction.targetID, b.curAction.target);
    }
    else if(result === "defended") {
      b.updateBuffs(b.curAction.targetID, b.curAction.target);
    }

    b.displayAction(`${b.curAction.actor.name} ${b.curAction.desc}!\n${b.curAction.quickDesc}`).then(() => {
      b.createLog();

      if(result === "death") {
        b.enemyDeath(b.curAction.targetID);
      }
      else {
        b.endAllyAction();
      }
    });
  },
  startAllyAction(i) {
    const ally = s.allies[s.party[i]];
    b.curAction = new b.Action(ally);

    //func?
    $(".ally-card").removeClass("current-action");
    $(".ally-card").removeClass("current-support");
    $(".enemy-card").removeClass("current-target");
    $("#ally-info #" + s.party[i]).addClass("current-action");
    $("header h3, #action-title").html(ally.name + "'s Action");

    //create attack
    const allyAction = p.action(ally);
    const actionType = allyAction.type;
    if(actionType == "ability") {
      b.abilAction(allyAction.abil);
    }
    if(actionType == "attack") {
      b.atkAction();
    }

    //select random target (for now)
    const target = Math.floor(Math.random() * b.enemies.length);
    b.setTarget("enemy", target);

    b.allyAction(i);
    b.actionNum++;
  },
  endAllyAction() {
    if(b.enemies.length == 0) {
      b.endBattle(); //all dead
    }
    else if(b.actionNum < s.party.length) {
      b.startAllyAction(b.actionNum);
    }
    else b.startEnemyPhase(); //all ally actions done
  },
  startEnemyPhase() {
    $(".ally-card").removeClass("current-action");
    $(".enemy-card").removeClass("current-target");
    $("#display-action p").text("");

    b.curPhase = ENEMY;
    $("header h2").html("Enemy Phase");
    $("header h3, #action-title").html("");
    b.actionNum = 0;

    b.showBanner("Enemy Phase").then(() => b.enemyAction(b.actionNum));
  },
  enemyAction(i) {
    //update action headers
    $("header h3, #action-title").html(b.enemies[i].name + "'s Action");
    $("#enemy-info #" + i).addClass("current-action");
    
    //create attack
    const atk = e.attack(b.enemies[i]);
    let t = Math.floor(Math.random() * s.party.length + 1);
    let target;

    let targetCard = "#ally-info ";
    if(t >= s.party.length) {
      target = s.mc;
      targetCard += "#player-info"
      t = -1;
    } 
    else {
      targetCard += "#" + s.party[t];
      target = s.allies[s.party[t]];
      t = s.party[t];
    }
    $(targetCard).addClass("current-target"); 

    //define action
    b.curAction = new b.Action(b.enemies[i]);
    b.curAction.type = "attack";
    b.curAction.target = target;
    b.curAction.targetID = t;
    b.curAction.desc = atk.desc;
    b.curAction.basePow = atk.dmg;
    b.curAction.finalPow = c.calcDamage(target, b.curAction.basePow);

    //update player health 
    c.takeDamage(target, b.curAction.finalPow);
    b.updateHP("ally", target, t);

    //show action description
    $("#action-desc").show();
    b.displayAction(`${b.enemies[i].name} ${b.curAction.desc} ${target.name}!\n${target.name} takes ${b.curAction.finalPow} damage!`).then(() => {
      $(".ally-card").removeClass("current-target");
      b.endEnemyAction();
    });

  },
  endEnemyAction() {
    $("#enemy-info #" + b.actionNum).removeClass("current-action");
    b.createLog();

    if(c.isDead(s.mc)) {
      b.playerDeath();
    }
    else { //continue battle
      b.actionNum++;
      if(b.actionNum < b.enemies.length) {
          b.enemyAction(b.actionNum);
      } else b.nextTurn(); //all enemy actions done
    }
  },
  endBattle() { //victory
    $("header").html(""); //change to default
    Story.show(b.endPassage);
  },

  displayAction(t) {
    return new Promise((resolve) => {
      typeText(t, "#display-action p").then(() => { 
        $("#display-action #confirm-btn").show().on("click", function(e) {
          resolve();
          $(this).hide();
        });
      });
    });
  },
  toggleLog() {
    $("#battle-log").toggleClass("open");
    if($("#battle-log").hasClass("open")) {
      $("#open-log").text("Close \u003E");
    } 
    else {
      $("#open-log").text("Log \u003C");
    }
  },
  //create and display a log entry of current action
  createLog() {
    let targetName = b.curAction.target.name;
    let className;

    if(b.curPhase == ENEMY) {
      className = "enemy-desc";
    }
    else if(b.curPhase == ALLY) {
      className = "ally-desc";
    }
    let actDesc = `<div class="${className}">${b.curAction.actor.name} ${b.curAction.desc}!`;

    if(b.curAction.type == "attack") {
      actDesc += `<br/>${targetName} takes ${b.curAction.finalPow} damage.`;
    }
    else if(b.curAction.type == "heal") {
      actDesc += `<br/>${targetName} regains ${b.curAction.finalPow} HP.`;
    }
    else if(b.curAction.type === "sp regain") {
      actDesc += `${targetName} regains ${b.curAction.finalPow} SP.`;
    }
    actDesc += "</div>";

    b.log.push(actDesc);
    $(actDesc).insertAfter("#battle-log .heading#turn-" + b.turnNum);
  },
  showBanner(text) {
    $("#battle").addClass("pause");
    $("#action-desc").hide();

    $("#banner span").text(text);
    $("#banner").addClass("move");

    return new Promise(resolve => {
      setTimeout(() => {
        $("#banner").removeClass("move");
        $("#battle").removeClass("pause");
        resolve();
      }, 5000);
    });
  },
  updateHP(type, target, i) {
    let card;
    if(type == "ally") {
      card = "#ally-info #";
      if(i < 0) card += "player-info"
      else card += i;
    }
    else if(type == "enemy") {
      card = "#enemy-info #" + i;
    }

    $(card + " .current-hp .bar").css("width", c.getHealthPer(target) + "%");
    $(card + " .current-hp span:last-child").html(target.curHp + '/' + target.maxHp);
  },
  //update ally's sp indicators
  updateSP(i, a) {
    if(i < 0) i = "player-info";

    $("#ally-info #" + i + " .current-sp .bar").css("width", p.getSpPer(a) + "%");
    $("#ally-info #" + i + " .current-sp span:last-child").html(a.curSp + '/' + a.maxSp);
  },
  updateBuffs(i, a) {
    if(i < 0) i = "player-info";

    let buffList = "";
    if(c.hasBuff(a, "def+")) buffList += "<span>Def+</span>";

    $("#ally-info #" + i + " .current-buffs").html(buffList);
  },

  /* Death scenes */
  enemyDeath(i) {
    //create log
    const log = `<div class="death-desc"> ${b.enemies[i].name} perishes!</div>`;
    b.log.push(log);
    $(log).insertAfter("#battle-log .heading#turn-" + b.turnNum);

    b.displayAction(`${b.enemies[i].name} is defeated!`).then(() => b.endAllyAction());

    //remove enemy and update view
    b.enemies.splice(i, 1); 
    Story.renderPassageToSelector("Battle-Enemies", "#enemy-info");
  },
  playerDeath() {
    //simple for now
    popup("Your HP dropped to zero!").then(() => Story.show("Game Over"));
  },


  /* Player action */
  selectAction(opt) {
    b.endTargetSel();
    b.clearSelection();
    b.setSelected(opt);
    b.hideOptionList();

    const action = $(opt).text();
    if(action === "Attack") {
      b.atkAction();
      b.setupSelection("enemy");
    }
    else if(action === "Ability") {
      b.showOptionList("Battle-Abilities");
    }
    else if(action === "Item") {
      b.showOptionList("Battle-Inventory");
    }
    else if(action === "Defend") {
      b.defAction();
      b.showActionConf();
    }
  },
  //specific ability selected
  setAbil(a, i) {
    $(a).addClass("selected");
    b.abilAction(i);
    
    if(b.curAction.type === "attack") {
      b.setupSelection("enemy");
    }
    else if(b.curAction.type === "heal") {
      b.setupSelection("ally");
    }
  },
  //specific item selected
  setItem(opt, i) {
    $(opt).addClass("selected");
    b.itemAction(i);
    b.setupSelection("ally");
  },


  setSelected(opt) { $(opt).addClass("selected"); },
  //clear selection items
  clearSelection() {
    $(".action-opt").removeClass("selected");
    $(".enemy-card").removeClass("current-target");
    $(".ally-card").removeClass("current-support");
  },
  //populate & show option list
  showOptionList(list) {
    $("#option-list").show();
    Story.renderPassageToSelector(list, "#option-list");
  },
  //hide option list
  hideOptionList() {
    $("#option-list").hide();
  },
  cancelAction() {
    $("#action-desc").hide();
    b.clearSelection();
    $("#ally-info").removeClass("target");
    $("#enemy-info").removeClass("target");
    $("#battle").removeClass("pause");
  },

  setupSelection(type) {
    $("#" + type + "-info").addClass("target");
    $("." + type + "-card").on("click", function(e) {
      b.setTarget(type, $(this).attr("id"));
      b.showActionConf();
      b.endTargetSel();   
    });

    $("#target-popup").show();
    $("#target-popup button").on("click", () => {
      //disable enemy selection & reset
      $("." + type + "-card").off("click"); //set to info later
      b.cancelAction();
      $("#target-popup").hide();
    });
  },
  //end enemy selection popup
  endTargetSel() {
    $("#target-popup").hide();
  },

  //show desc of action and confirm button
  showActionConf() {
    let conf = `Use ${b.curAction.item} on ${b.curAction.target.name}?`;

    if(b.curAction.type == "defend") {
      conf = "Bolster your defence for the next turn?"
    }
    $("#action-desc p").html(conf);
    $("#action-desc").show();
    $("#battle").addClass("pause");
  },


  /* ALLY ACTIONS */
  //create attack action
  atkAction() {
    //set up action according to eqpt weapon
    b.curAction.type = "attack";
    b.curAction.item = p.getWeaponName(b.curAction.actor);
    b.curAction.desc = `attacks with ${b.curAction.item}`;
    b.curAction.basePow = p.getWeaponDmg(b.curAction.actor);
    b.curAction.sp = null;
  },
  //create ability action
  abilAction(i) {
    const abil = b.curAction.actor.abilities[i];
    b.curAction.type = abil.type;
    b.curAction.item = abil.name;
    b.curAction.basePow = p.getAbilPow
    (b.curAction.actor, abil);
    b.curAction.sp = abil.sp;

    if(abil.type === "attack") {
      b.curAction.desc = `uses ${b.curAction.item}`;
    }
    if(abil.type === "heal") {
      b.curAction.finalPow = b.curAction.basePow;
      b.curAction.desc = `uses ${b.curAction.item}`;
    }
  },
  //create defence action
  defAction() {
    b.curAction.type = "defend";
    b.curAction.desc = "prepares defence";
    b.curAction.target = b.curAction.actor; //allies too?
    b.curAction.targetID = -1; 
    b.curAction.sp = null;
  },
  //item action selected
  itemAction(i) {
    const item = itemList[i];
    b.curAction.type = item.efct;
    b.curAction.usedItem = i;
    b.curAction.item = item.name;
    b.curAction.basePow = b.curAction.finalPow = item.pow;
    b.curAction.sp = null;

    b.curAction.desc = `uses ${b.curAction.item}`;
  },

  //set ally's action's target
  setTarget(type, i) {
    b.curAction.targetID = i; 

    if(type == "enemy") {
      b.curAction.target = b.enemies[i];
      b.curAction.finalPow = c.calcDamage(b.enemies[i], b.curAction.basePow); 
      $("#" + type + "-info #" + i).addClass("current-target");   
      $("#" + type + "-info").removeClass("target");
    }
    else if(type == "ally") {
      if(i === "player-info") {
        b.curAction.targetID = -1; 
        b.curAction.target = s.mc;
      }
      else {
        b.curAction.target = s.allies[i];
      }
      $("#" + type + "-info #" + i).addClass("current-support"); 
      $("#" + type + "-info").removeClass("target");
    }
  }
}