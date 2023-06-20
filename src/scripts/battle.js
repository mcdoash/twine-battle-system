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
      item; //abil, weapon, etc
      desc;
      target;
      baseDmg;
      finalDmg;

      constructor(a) { this.actor = a; }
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
        console.log("R");
        b.nextTurn();
    });
    setTimeout(() => Story.show("Battle"), 150);
    //setTimeout(() => b.nextTurn(), 150);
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

      //remove damage and check if dead
      c.takeDamage(b.enemies[b.curAction.target], b.curAction.finalDmg);

      if(c.isDead(b.enemies[b.curAction.target])) {
          b.enemyDeath(b.curAction.target);
      }
      else {
          //update health bar
          $("#enemy-info #" + b.curAction.target + " .bar").css("width", c.getHealthPer(b.enemies[b.curAction.target]) + "%");
          $("#enemy-info #" + b.curAction.target + " span:last-child").html(b.enemies[b.curAction.target].curHp + '/' + b.enemies[b.curAction.target].maxHp);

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
      b.curAction.desc = atk.desc;
      b.curAction.baseDmg = atk.dmg;
      b.curAction.finalDmg = c.calcDamage(s.mc, b.curAction.baseDmg);

      //update player health 
      c.takeDamage(s.mc, b.curAction.finalDmg);
      $("#player-info #current-hp .bar").css("width", c.getHealthPer(s.mc) + "%");
      $("#current-hp span:last-child").html(s.mc.curHp + '/' + s.mc.maxHp);

      //show action description
      $("#action-desc p:first-child").html(b.enemies[i].name + " " + b.curAction.desc + " " + s.mc.name + "!");
      $("#action-desc p:last-child").html(s.mc.name + " takes " + b.curAction.finalDmg + " damage!");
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
      $("header").html(""); //change to defualt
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
          targetName = b.enemies[b.curAction.target].name;
          className = "ally-desc";
      }

      const actDesc = "<div class='" + className + "'>" + b.curAction.actor.name + " " + b.curAction.desc + "!<br/>" + targetName + " takes " + b.curAction.finalDmg + " damage.</div>";
      b.log.push(actDesc);
      $(actDesc).insertAfter("#battle-log .heading#turn-" + b.turnNum);
  },
  //update player's sp indicators
  updateSP() {
      $("#player-info #current-sp .bar").css("width", p.getSpPer(s.mc) + "%");
      $("#current-sp span:last-child").html(s.mc.curSp + '/' + s.mc.maxSp);
  },


  /* Death scenes */
  enemyDeath(i) {
      //create log
      const log = "<div class='death-desc'>" + b.enemies[i].name + " perishes!</div>";
      b.log.push(log);
      $(log).insertAfter("#battle-log .heading#turn-" + b.turnNum);

      setup.popup("You defeated " + b.enemies[i].name + "!").then(() => b.startEnemyPhase());

      //remove enemy and update view
      b.enemies.splice(b.curAction.target, 1); 
      Story.renderPassageToSelector("Battle-Enemies", "#enemy-info");
  },
  playerDeath() {
      //simple for now
      setup.popup("Your HP dropped to zero!").then(() => Story.show("Game Over"));
  },


  /* Player action */
  //attack ation selected
  atkAction(opt) {
      b.clearSelection();
      b.setSelected(opt);
      $("#option-list").html("");

      //set up action according to eqpt weapon
      b.curAction.item = p.getWeaponName(b.curAction.actor);
      b.curAction.desc = `attacks with ${b.curAction.item}`;
      b.curAction.baseDmg = p.getWeaponDmg(b.curAction.actor);
      b.curAction.sp = null;

      b.setupEnemySel();
  },
  //ability action selected
  abilAction(opt) {
      b.clearSelection();
      b.setSelected(opt);
      $("#dim-battle").show();
      
      $("#option-list").addClass("abil");
      Story.renderPassageToSelector("Battle-Abilities", "#option-list"); //show ability list
  },
  //specific ability selected
  setAbil(a, i) {
      b.clearSelection();
      $(a).addClass("selected");
      $("#use-abil").addClass("selected");

      //set up action 
      const abil = b.curAction.actor.abilities[i];
      b.curAction.item = abil.name;
      b.curAction.desc = `uses ${b.curAction.item}`;
      b.curAction.baseDmg = p.getAbilDmg(b.curAction.actor, abil);
      b.curAction.sp = abil.sp;

      //remove ability styling
      $("#option-list").removeClass("abil");
      $("#dim-battle").hide();
      b.setupEnemySel();
  },

  setSelected(opt) { $(opt).addClass("selected"); },
  //clear selection items
  clearSelection() {
      $(".action-opt").removeClass("selected");
      $(".enemy-card").removeClass("selected");
  },

  setupEnemySel() {
      console.log("ooo");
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
      b.curAction.finalDmg = c.calcDamage(b.enemies[i], b.curAction.baseDmg);

      b.showActionConf();
      b.endEnemySel();        
  },
  //end enemy selection dimmer
  endEnemySel() {
      $("#enemy-info").removeClass("dim");
      $("#top-section .dimmer").hide().off("click");
  },

  //shoe desc of action and confirm button
  showActionConf() {
      $("#action-desc p").html("Use " + b.curAction.item + " on " + b.enemies[b.curAction.target].name + " for " + b.curAction.finalDmg + " damage?");
      $("#next-action").show();
  }
}