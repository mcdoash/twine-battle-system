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
      type; //attack, heal, item, etc.
      item; //abil, weapon, etc
      desc;
      target;
      basePow;
      finalPow;

      constructor(a) { this.actor = a; }

      act() {
        if(this.type == "attack") {
          return this.attack();
        }
        else if(this.type == "heal") {
          return this.heal();
        }
        else if(this.type == "sp regain") {
          return this.regainSP();
        }
        else if(this.type == "defend") {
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
        c.heal(s.mc, this.finalPow);
        return "healed";
      }
      regainSP() {
        p.regainSP(s.mc, this.finalPow);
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
    //Story.show("Battle");
    Story.events.on("ready", () => {
        b.nextTurn();
    });
    setTimeout(() => Story.show("Battle"), 150);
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
      $("header h2").html("Ally Phase");
      b.startUserAction();
  },
  startUserAction() {
      //update SP
      p.regainSP(s.mc);
      b.updateSP();

      //apply cooldowns
      c.cooldown(s.mc);
      Story.renderPassageToSelector("Player Buffs", "#player-info #current-buffs");

      //show player action menus
      $("header h3, #action-title").html("Your Action");
      Story.renderPassageToSelector("Battle-PlayerAction", "#action-info div");
      
      b.curAction = new b.Action(s.mc);
  },
  endUserAction() {
      b.clearSelection();
      b.createLog();

      //reduce SP if ability used
      if(b.curAction.sp != null) {
          p.useSP(s.mc, b.curAction.sp);
          b.updateSP();
      }

      //remove item if used
      if(b.curAction.usedItem) {
        inventory.removeItem(b.curAction.usedItem);
      }

      let result = b.curAction.act();
      //update buff list
      Story.renderPassageToSelector("Player Buffs", "#player-info #current-buffs");

      if(result === "death") {
          b.enemyDeath(b.curAction.target);
      }
      else {
        if(result === "injured") {
          b.updateHP("enemy", b.enemies[b.curAction.target]);
        }
        else if(result === "healed") {
          b.updateHP("player", s.mc);
        }
        else if(result === "regained sp") {
          b.updateSP();
        }
        b.startEnemyPhase();
      }
  },
  startEnemyPhase() {
      if(b.enemies.length == 0)
          b.endBattle(); //all dead
      else {
          b.curPhase = ENEMY;
          $("header h2").html("Enemy Phase");
          b.actionNum = 0;
          b.enemyAction(b.actionNum); //first enemy
      }
  },
  enemyAction(i) {
      //update action headers
      $("header h3, #action-title").html(b.enemies[i].name + "'s Action");
      Story.renderPassageToSelector("Battle-EnemyAction", "#action-info div");

      b.curAction = new b.Action(b.enemies[i]);

      //create attack
      const atk = e.attack(b.enemies[i]);
      b.curAction.type = "attack";
      b.curAction.desc = atk.desc;
      b.curAction.basePow = atk.dmg;
      b.curAction.finalPow = c.calcDamage(s.mc, b.curAction.basePow);
      
      //update player health 
      c.takeDamage(s.mc, b.curAction.finalPow);
      b.updateHP("player", s.mc);

      //show action description
      $("#action-desc p:first-child").html(b.enemies[i].name + " " + b.curAction.desc + " " + s.mc.name + "!");
      $("#action-desc p:last-child").html(s.mc.name + " takes " + b.curAction.finalPow + " damage!");
  },
  endEnemyAction() {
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


  //create and display a log entry of current action
  createLog() {
    let targetName, className;

    if(b.curPhase == ENEMY) {
        targetName = s.mc.name;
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
  updateHP(type, p) {
    let id;
    if(type == "player") {
      id = "#player-info #current-hp";
    }
    if(type == "enemy") {
      id = "#enemy-info #" + b.curAction.target;
    }

    $(id + " .bar").css("width", c.getHealthPer(p) + "%");
    $(id + " span:last-child").html(p.curHp + '/' + p.maxHp);
  },
  //update player's sp indicators
  updateSP() {
      $("#player-info #current-sp .bar").css("width", p.getSpPer(s.mc) + "%");
      $("#current-sp span:last-child").html(s.mc.curSp + '/' + s.mc.maxSp);
  },

  /* Death scenes */
  enemyDeath(i) {
      //create log
      const log = `<div class="death-desc"> ${b.enemies[i].name} perishes!</div>`;
      b.log.push(log);
      $(log).insertAfter("#battle-log .heading#turn-" + b.turnNum);

      popup(`You defeated ${b.enemies[i].name}!`).then(() => b.startEnemyPhase());

      //remove enemy and update view
      b.enemies.splice(b.curAction.target, 1); 
      Story.renderPassageToSelector("Battle-Enemies", "#enemy-info");
  },
  playerDeath() {
      //simple for now
      popup("Your HP dropped to zero!").then(() => Story.show("Game Over"));
  },


  /* Player action */
  //attack ation selected
  atkAction(opt) {
      b.clearSelection();
      b.setSelected(opt);
      $("#option-list").html("");

      //set up action according to eqpt weapon
      b.curAction.type = "attack";
      b.curAction.item = p.getWeaponName(b.curAction.actor);
      b.curAction.desc = `attacks with ${b.curAction.item}`;
      b.curAction.basePow = p.getWeaponDmg(b.curAction.actor);
      b.curAction.sp = null;

      b.setupEnemySel();
  },
  //ability action selected
  abilAction(opt) {
      b.clearSelection();
      b.setSelected(opt);
      $("#dim-battle").show();
      
      $("#option-list").addClass("expanded");
      Story.renderPassageToSelector("Battle-Abilities", "#option-list"); //show ability list
  },
  //specific ability selected
  setAbil(a, i) {
      b.clearSelection();
      $(a).addClass("selected");
      $("#use-abil").addClass("selected");

      //set up action 
      const abil = b.curAction.actor.abilities[i];
      b.curAction.type = abil.type;
      b.curAction.item = abil.name;
      b.curAction.basePow = p.getAbilPow
      (b.curAction.actor, abil);
      b.curAction.sp = abil.sp;

      if(abil.type === "attack") {
        b.curAction.desc = `uses ${b.curAction.item}`;
        b.setupEnemySel();
      }
      if(abil.type === "heal") {
        b.curAction.finalPow = b.curAction.basePow;
        b.curAction.desc = `uses ${b.curAction.item} to heal ${b.curAction.finalPow} HP`;
        b.showActionConf();
      }

      //remove ability styling
      $("#option-list").removeClass("expanded");
      $("#dim-battle").hide();
  },
  //defence action selected
  defAction(opt) {
      b.clearSelection();
      b.setSelected(opt);
      
      $("#option-list").html("");

      b.curAction.type = "defend";
      b.curAction.desc = "prepares defence";
      b.curAction.target = s.mc;
      b.curAction.sp = null;
      b.showActionConf();
  },
  //item action selected
  itemAction(opt) {
    b.clearSelection();
    b.setSelected(opt);
    $("#dim-battle").show();
    
    $("#option-list").addClass("expanded");
    Story.renderPassageToSelector("Battle-Inventory", "#option-list"); //show inventory
  },
  //specific ability selected
  setItem(opt, i) {
      b.clearSelection();
      $(opt).addClass("selected");
      $("#use-abil").addClass("selected");

      //set up action 
      const item = itemList[i];
      b.curAction.type = item.efct;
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
      b.showActionConf();

      //remove ability styling
      $("#option-list").removeClass("expanded");
      $("#dim-battle").hide();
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
      b.curAction.target = i;
      b.curAction.finalPow = c.calcDamage(b.enemies[i], b.curAction.basePow);

      b.showActionConf();
      b.endEnemySel();        
  },
  //end enemy selection dimmer
  endEnemySel() {
      $("#enemy-info").removeClass("dim");
      $("#top-section .dimmer").hide().off("click");
  },

  //show desc of action and confirm button
  showActionConf() {
    let conf;
    if(b.curAction.type == "attack") {
      conf = `Use ${b.curAction.item} on ${b.enemies[b.curAction.target].name} for ${b.curAction.finalPow} damage?`;
    }
    else if(b.curAction.type == "heal") {
      conf = `Use ${b.curAction.item} to heal ${b.curAction.finalPow} HP?`
    }
    else if(b.curAction.type == "defend") {
      conf = "Bolster your defence for the next turn?"
    }
    $("#action-desc p").html(conf);
    $("#next-action").show();
  }
}