window.b = {
    Battle: class {
        turnNum = 1;
        //allies = [];
        enemies = [];
        log = [];
    },

    abilAction(opt) {
        console.log(opt);
        $(opt).addClass("selected");
        renderToSelector("#option-list", "Battle-Abilities");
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