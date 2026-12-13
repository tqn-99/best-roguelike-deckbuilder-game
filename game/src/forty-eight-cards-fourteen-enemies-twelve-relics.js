// forty-eight-cards-fourteen-enemies-twelve-relics.js
// All named content for INTENT THIEF. A card is
// [name, cost, kind, damage, block, draw, energy, heal, rules text].
// Every card tears a little each time it is played; on its third play it
// tears in half, resolves twice as hard, and leaves the deck for the run.
export const CARDS = [
  ["Paper Cut",1,"attack",6,0,0,0,0,"Deal 6. Tears when played."],
  ["Borrowed Knife",1,"attack",7,0,0,0,0,"Deal 7. It was never yours."],
  ["Second-Hand Sword",2,"attack",13,0,0,0,0,"Deal 13. Previous owner: none."],
  ["Receipt Spike",0,"attack",3,0,1,0,0,"Deal 3. Draw 1. Keep the receipt."],
  ["Glass Fan",1,"attack",5,4,0,0,0,"Deal 5. Gain 4 Block."],
  ["Ink Splash",1,"attack",4,0,2,0,0,"Deal 4. Draw 2."],
  ["Folded Crane",0,"skill",0,5,0,0,0,"Gain 5 Block. It remembers flying."],
  ["Cardboard Shield",1,"skill",0,9,0,0,0,"Gain 9 Block."],
  ["Umbrella of Wills",2,"skill",0,14,1,0,0,"Gain 14 Block. Draw 1."],
  ["Held Breath",0,"skill",0,0,0,1,0,"Gain 1 Energy. Do not exhale yet."],
  ["Deep Breath",1,"skill",0,3,1,1,0,"Gain 3 Block, 1 Energy. Draw 1."],
  ["Tea Break",1,"skill",0,0,2,0,3,"Draw 2. Heal 3."],
  ["Bandage Coupon",0,"skill",0,2,0,0,4,"Gain 2 Block. Heal 4."],
  ["Suture Kit",2,"skill",0,6,0,0,9,"Gain 6 Block. Heal 9."],
  ["Pickpocket",1,"attack",4,0,1,0,0,"Deal 4. Draw 1. Steal costs 0 next."],
  ["Sleight of Hand",0,"skill",0,0,2,0,0,"Draw 2. Nothing up either sleeve."],
  ["Marked Card",1,"attack",9,0,0,0,0,"Deal 9. The corner is bent."],
  ["Loaded Dice",1,"attack",8,0,0,1,0,"Deal 8. Gain 1 Energy."],
  ["Trapdoor",2,"attack",10,6,0,0,0,"Deal 10. Gain 6 Block."],
  ["Chandelier Drop",3,"attack",22,0,0,0,0,"Deal 22. Mind the crystals."],
  ["Paper Guillotine",2,"attack",16,0,0,0,0,"Deal 16. Clean edge, dirty work."],
  ["Confetti Cannon",2,"attack",7,0,3,0,0,"Deal 7. Draw 3."],
  ["Smoke Bomb",1,"skill",0,8,1,0,0,"Gain 8 Block. Draw 1."],
  ["Mirror Coat",2,"skill",0,11,0,0,0,"Gain 11 Block. Reflect the stare."],
  ["Wax Seal",1,"skill",0,7,0,1,0,"Gain 7 Block. Gain 1 Energy."],
  ["Red Thread",1,"attack",6,0,0,0,2,"Deal 6. Heal 2."],
  ["Thimble Guard",0,"skill",0,4,1,0,0,"Gain 4 Block. Draw 1."],
  ["Needle Rain",2,"attack",12,0,1,0,0,"Deal 12. Draw 1."],
  ["Button Bomb",1,"attack",8,0,0,0,0,"Deal 8. Four holes, one fuse."],
  ["Velvet Hammer",2,"attack",14,0,0,0,0,"Deal 14. Softly."],
  ["Ledger of Debts",1,"power",0,0,1,1,0,"Draw 1. Gain 1 Energy. Debts compound."],
  ["Oathbreaker",2,"attack",15,0,0,0,0,"Deal 15. The oath had it coming."],
  ["Borrowed Tomorrow",0,"skill",0,0,1,1,0,"Draw 1. Gain 1 Energy. Repay later."],
  ["Pocket Sand",0,"attack",2,3,0,0,0,"Deal 2. Gain 3 Block."],
  ["Iron Bookmark",1,"attack",6,5,0,0,0,"Deal 6. Gain 5 Block."],
  ["Torn Page",0,"attack",4,0,0,0,0,"Deal 4. Already halfway gone."],
  ["Last Page",3,"attack",26,0,0,0,0,"Deal 26. No sequel."],
  ["Candle Wax",1,"skill",0,5,0,0,5,"Gain 5 Block. Heal 5."],
  ["Bell Rope",1,"attack",5,0,0,1,0,"Deal 5. Gain 1 Energy."],
  ["Moth Wing",0,"skill",0,3,1,0,0,"Gain 3 Block. Draw 1."],
  ["Gilded Edge",2,"attack",11,0,2,0,0,"Deal 11. Draw 2."],
  ["Silent Auction",1,"skill",0,4,2,0,0,"Gain 4 Block. Draw 2. Bid nothing."],
  ["Counterfeit Crown",2,"power",0,8,1,1,0,"Gain 8 Block, 1 Energy. Draw 1."],
  ["Stolen Umbrella",1,"attack",7,5,0,0,0,"Deal 7. Gain 5 Block. Rain included."],
  ["Funeral Fan",2,"attack",13,0,0,0,4,"Deal 13. Heal 4."],
  ["Archivist's Key",1,"skill",0,6,2,0,0,"Gain 6 Block. Draw 2."],
  ["Final Draft",2,"attack",17,0,0,0,0,"Deal 17. No revisions survive."],
  ["Your Own Signature",3,"attack",20,10,0,0,0,"Deal 20. Gain 10 Block. Sign here."],
].map((c, i) => ({ id: i, name: c[0], cost: c[1], kind: c[2], dmg: c[3], block: c[4],
  draw: c[5], energy: c[6], heal: c[7], text: c[8] }));

// An enemy intent is [kind, value, label]. Intents are the game: the player
// can STEAL one, turning it into a card in hand, and the enemy loses its turn.
export const ENEMIES = [
  ["Toll Collector",38,[["attack",9,"Collect Toll"],["defend",10,"Raise Ledger"],["attack",12,"Final Notice"]]],
  ["Paper Moth",30,[["attack",7,"Wing Dust"],["buff",3,"Grow Brighter"],["attack",11,"Flame Dive"]]],
  ["Ledger Golem",64,[["attack",13,"Audit Slam"],["defend",14,"Close Books"],["attack",16,"Compound Interest"]]],
  ["Umbrella Duelist",42,[["attack",10,"Parry Thrust"],["attack",8,"Rain Lunge"],["defend",9,"Open Canopy"]]],
  ["Candle Nun",36,[["heal",10,"Light Another"],["attack",9,"Wax Lash"],["buff",2,"Vigil"]]],
  ["Button Knight",52,[["attack",11,"Four-Hole Charge"],["defend",12,"Sewn Shut"],["attack",14,"Loose Thread"]]],
  ["Archivist",46,[["attack",10,"Shush"],["buff",3,"Catalogue You"],["attack",15,"Due Date"]]],
  ["Mirror Twin",44,[["attack",12,"Your Move, Returned"],["defend",10,"Same Coat"],["attack",9,"Left-Handed"]]],
  ["Bell Ringer",40,[["attack",8,"First Toll"],["attack",11,"Second Toll"],["buff",4,"Third Toll"]]],
  ["Confetti Brute",58,[["attack",14,"Party Foul"],["defend",8,"Paper Armour"],["attack",17,"Grand Finale"]]],
  ["Key Thief",34,[["attack",9,"Pick Your Pocket"],["attack",13,"Lock You Out"],["heal",8,"Hide in Walls"]]],
  ["Ink Serpent",48,[["attack",12,"Blot Bite"],["buff",3,"Coil in Margins"],["attack",15,"Full Stop"]]],
  ["The Underwriter",88,[["attack",16,"Deny Claim"],["defend",16,"Fine Print"],["attack",20,"Act of God"]]],
  ["The Author",96,[["attack",17,"Rewrite You"],["buff",4,"Second Draft"],["attack",22,"Kill Your Darling"]]],
].map((e, i) => ({ id: i, name: e[0], hp: e[1],
  intents: e[2].map((x) => ({ kind: x[0], value: x[1], label: x[2] })) }));

export const RELICS = [
  ["Brass Thimble","Start each battle with 6 Block."],
  ["Second Pocket","+1 Energy every turn."],
  ["Torn Map Corner","Stealing an intent costs 0."],
  ["Warm Candle","Heal 4 after every battle."],
  ["Gold Tooth","Gain 25% more gold."],
  ["Glass Eye","Draw 1 extra card on turn 1."],
  ["Iron Bookmark","Cards tear half as fast in Act 3."],
  ["Pocket Watch","First card each battle costs 0."],
  ["Red Ribbon","Heal 2 whenever you steal."],
  ["Wax Ear","Enemies start Vulnerable: +2 damage taken."],
  ["Spare Key","Shop prices are 20% lower."],
  ["The Blank Page","Your third tear each battle heals 6."],
].map((r, i) => ({ id: i, name: r[0], text: r[1] }));

export const ACTS = [
  { name: "ACT I · THE TOLL HOUSE", boss: 12, rooms: "Toll stairs, moth attics, ledger vaults" },
  { name: "ACT II · THE PAPER CATHEDRAL", boss: 13, rooms: "Candle naves, mirror cloisters, bell towers" },
  { name: "ACT III · THE AUTHOR'S DESK", boss: 13, rooms: "Margin seas, draft graveyards, the final page" },
];

export const ROOM_KINDS = {
  battle: { icon: "⚔", label: "Battle" },
  elite:  { icon: "♛", label: "Elite — relic" },
  rest:   { icon: "☾", label: "Rest / repair tears" },
  shop:   { icon: "◈", label: "Shop" },
  event:  { icon: "?", label: "Strange room" },
  boss:   { icon: "☠", label: "BOSS — ends the act" },
};
