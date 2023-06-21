let inventory = {
  addItem(i, quan = 1) {
    //check valid item
    if(!itemList[i]) return false;

    if(!s.inventory[i]) {
      s.inventory[i] = quan;
    }
    else s.inventory[i] += quan;
  },

  useItem(target, i) {
    let item = itemList[i];

    if(item.efct == "heal") {
      c.heal(target, item.pow);
    }
    else if(item.efct == "sp regain") {
      p.regainSP(target, item.pow);
    }

    inventory.removeItem(i);
  },

  removeItem(i, quan = 1) {
    s.inventory[i] -= quan;
    if(s.inventory[i] <= 0) {
      delete s.inventory[i];
    }
  }
}


//list of possible items to aquire
const itemList = {
  healthPotion: {
    name: "Health Potion",
    desc: "Heals 5 HP.",
    pow: 5,
    efct: "heal"
  },
  spPotion: {
    name: "SP Potion",
    desc: "Restores 10 SP.",
    pow: 10,
    efct: "sp regain"
  }
};