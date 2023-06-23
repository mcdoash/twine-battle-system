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
    basePow;
    finalPow;

    constructor(a) { this.actor = a; }

    act() {
      if(this.type == "attack") {
        this.quickDesc = `${b.enemies[b.curAction.target].name} took ${this.finalPow} damage!`;
        return this.attack();
      }
      else if(this.type == "heal") {
        this.quickDesc = `${this.target.name} regained ${this.finalPow} HP!`;
        return this.heal();
      }
      else if(this.type == "sp regain") {
        this.quickDesc = `${this.target.name} regained ${this.finalPow} SP!`;
        return this.regainSP();
      }
      else if(this.type == "defend") {
        this.quickDesc = `Defence up!`;
        return this.defBuff();
      }
    }
    attack() {
      //remove damage and check if dead
      c.takeDamage(b.enemies[this.target], this.finalPow);
      if(c.isDead(b.enemies[this.target])) {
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

    //apply cooldowns
    c.cooldown(s.mc);
    Story.renderPassageToSelector("Player Buffs", "#player-info .current-buffs");

    //show player action menus
    Story.renderPassageToSelector("Battle-PlayerAction", "#action-info #menus");
    $("#player-info").addClass("current-action");
    
    b.curAction = new b.Action(s.mc);
  },
  endUserAction() {
    //clear confirmation state
    Story.renderPassageToSelector("Battle-ActionConfirm", "#action-info #menus");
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
      b.updateHP("enemy", b.enemies[b.curAction.target]);
    }
    else if(result === "healed") {
      b.updateHP("ally", b.curAction.target); //!
    }
    else if(result === "regained sp") {
      b.updateSP(i, b.curAction.target);
    }
    else if(result === "defended") {
      //Story.renderPassageToSelector("Player Buffs", "#player-info #current-buffs");
    }

    popup(b.curAction.quickDesc, "OK", "#action-desc").then(() => {
      b.createLog();

      if(result === "death") {
        b.enemyDeath(b.curAction.target);
      }
      else {
        b.endAllyAction();
      }
    });
  },
  startAllyAction(i) {
    const ally = s.allies[s.party[i]];
    b.curAction = new b.Action(ally);

    $(".ally-card").removeClass("current-action");
    $(".enemy-card").removeClass("current-target");
    $("#ally-info #" + s.party[i]).addClass("current-action");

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

    popup(`${ally.name} ${b.curAction.desc}!`, "Next", "#action-desc").then(() => {
      b.allyAction(i);
      b.actionNum++;
    });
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

    b.curPhase = ENEMY;
    $("header h2").html("Enemy Phase");
    b.actionNum = 0;
    b.enemyAction(b.actionNum); //first enemy
  },
  enemyAction(i) {
    //update action headers
    $("#enemy-info #" + i).addClass("current-action");
    
    //create attack
    const atk = e.attack(b.enemies[i]);
    let target = Math.floor(Math.random() * s.party.length + 1);

    let targetCard = "#ally-info ";
    if(target >= s.party.length) {
      target = s.mc;
      targetCard += "#player-info"
    } 
    else {
      targetCard += "#" + s.party[target];
      target = s.allies[s.party[target]];
    }
    $(targetCard).addClass("current-target"); 

    //define action
    b.curAction = new b.Action(b.enemies[i]);
    b.curAction.type = "attack";
    b.curAction.target = target;
    b.curAction.desc = atk.desc;
    b.curAction.basePow = atk.dmg;
    b.curAction.finalPow = c.calcDamage(target, b.curAction.basePow);


    //show action description
    popup(`${b.enemies[i].name} ${b.curAction.desc} on ${target.name}!`, "Next", "#action-desc").then(() => {
      //update player health 
      c.takeDamage(target, b.curAction.finalPow);
      b.updateHP("ally", target, targetCard);

      popup(`${target.name} takes ${b.curAction.finalPow} damage!`, "Next", "#action-desc").then(() => {
        $(".ally-card").removeClass("current-target");
        b.endEnemyAction();
      });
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
    let targetName, className;

    if(b.curPhase == ENEMY) {
      targetName = b.curAction.target.name;
      className = "enemy-desc";
    }
    else if(b.curPhase == ALLY) {
      className = "ally-desc";
    }
    let actDesc = `<div class="${className}">${b.curAction.actor.name} ${b.curAction.desc}!`;

    if(b.curAction.type == "attack") {
      targetName = targetName || b.enemies[b.curAction.target].name;
      actDesc += `<br/>${targetName} takes ${b.curAction.finalPow} damage.`;
    }
    actDesc += "</div>";

    b.log.push(actDesc);
    $(actDesc).insertAfter("#battle-log .heading#turn-" + b.turnNum);
  },
  updateHP(type, p, card) {
    if(type == "player") {
      card = "#player-info .current-hp";
    }
    else if(type == "ally") {
      card += " .current-hp";
    }
    else if(type == "enemy") {
      card = "#enemy-info #" + b.curAction.target;
    }

    $(card + " .bar").css("width", c.getHealthPer(p) + "%");
    $(card + " span:last-child").html(p.curHp + '/' + p.maxHp);
  },
  //update ally's sp indicators
  updateSP(i, a) {
    if(i < 0) i = "player-info";

    $("#ally-info #" + i + " .current-sp .bar").css("width", p.getSpPer(a) + "%");
    $("#ally-info #" + i + " .current-sp span:last-child").html(a.curSp + '/' + a.maxSp);
  },

  /* Death scenes */
  enemyDeath(i) {
    //create log
    const log = `<div class="death-desc"> ${b.enemies[i].name} perishes!</div>`;
    b.log.push(log);
    $(log).insertAfter("#battle-log .heading#turn-" + b.turnNum);

    popup(`${b.enemies[i].name} is defeated!`, "OK", "#action-desc").then(() => b.endAllyAction());

    //remove enemy and update view
    b.enemies.splice(b.curAction.target, 1); 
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
      b.setupAllySel();
      b.showActionConf();
    }
  },
  //specific item selected
  setItem(opt, i) {
    $(opt).addClass("selected");
    b.itemAction(i);
    b.showActionConf();
  },


  setSelected(opt) { $(opt).addClass("selected"); },
  //clear selection items
  clearSelection() {
    $(".action-opt").removeClass("selected");
    $(".enemy-card").removeClass("current-target");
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
    $("#battle").removeClass("pause");
  },

  setupSelection(type) {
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
    let conf;
    if(b.curAction.type == "attack") {
      conf = `Use ${b.curAction.item} on ${b.enemies[b.curAction.target].name}?`;
    }
    else if(b.curAction.type == "heal") {
      conf = `Use ${b.curAction.item} to heal ${b.curAction.finalPow} HP?`
    }
    else if(b.curAction.type == "defend") {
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
      b.curAction.target = b.curAction.actor; //for now
      b.curAction.finalPow = b.curAction.basePow;
      b.curAction.desc = `uses ${b.curAction.item} to heal ${b.curAction.finalPow} HP`;
    }
  },
  //create defence action
  defAction() {
    b.curAction.type = "defend";
    b.curAction.desc = "prepares defence";
    b.curAction.target = b.curAction.actor;
    b.curAction.sp = null;
  },
  //item action selected
  itemAction(i) {
    const item = itemList[i];
    b.curAction.type = item.efct;
    b.curAction.target = b.curAction.actor; //for now
    b.curAction.usedItem = i;
    b.curAction.item = item.name;
    b.curAction.basePow = b.curAction.finalPow = item.pow;
    b.curAction.sp = null;

    b.curAction.desc = `uses ${b.curAction.item} to `;
    if(item.efct === "heal") {
      b.curAction.desc += `heal ${b.curAction.finalPow} HP`;
    }
    else if(item.efct === "sp regain") {
      b.curAction.desc += `regain ${b.curAction.finalPow} SP`;
    }
  },

  //set ally's action's target
  setTarget(type, i) {
    $("#" + type + "-info #" + i).addClass("current-target");

    //set up prelim action info 
    if(type == "enemy") {
      b.curAction.target = i;
      b.curAction.finalPow = c.calcDamage(b.enemies[i], b.curAction.basePow);    
    }
    else if(type == "ally") {
      b.curAction.target = s.allies[s.party[i]];
    }

  }
}