// Stable, zero-based PlayStation list order. Percentages are an Exophase snapshot.
// Each entry has a title, a brief objective, rarity, a tip, and optionally a counter.
const data = [
["Vice Got a Price!", "Earn all 54 other trophies in GTA VI.", 0.11, "All 54 requirements belong to the single-player game. The tracker awards platinum automatically when you mark the last one earned."],
["Just Like Paradise", "Finish the opening mission, “Gone Fishing”.", 100, "Play through the first mission of Chapter 1. This is the first story trophy."],
["Paradise Lost", "Finish Chapter 1.", 80.58, "If the trophy hasn’t appeared at the chapter break, finish the first mission of Chapter 2."],
["T**s Ass Drug Money", "Finish Chapter 2.", 66.18, "Continue into Chapter 3 and finish its opening mission to trigger the unlock."],
["Vice City, Baby!", "Finish Chapter 3.", 26.35, "Play the first two missions of Chapter 4 if you’re still waiting for the unlock."],
["Top Of The World, Ma", "Finish Chapter 4.", 10.92, "The unlock comes at the end of the last main mission in Chapter 4."],
["You Gotta Know When to Get Off", "Reach the end of the main story.", 9.31, "After Chapter 5, check Progress → Stats for the in-game 100% list. You can keep exploring after the credits."],
["Trust", "Finish “Breakfast Run”.", 74.38, "Part of the main story in Chapter 2."],
["Break the Bank", "Finish “The Cartel Heist”.", 26.52, "Keep following the main missions in Chapter 3."],
["Family Matters", "Finish “Child’s Play”.", 15.55, "Part of the main story in Chapter 4."],
["DWNFALL", "Finish “Headliners”.", 12.93, "Part of the main story in Chapter 4."],
["Hi-Jacked", "Finish “VCIA Takedown”.", 12.64, "Part of the main story in Chapter 4."],
["Snow Storm", "Finish “Operation Savage Glory”.", 10.47, "Follow the main missions in Chapter 5."],
["A Long Road", "Reach 100% on the in-game completion checklist.", 0.11, "Open Progress → Stats after the story. Earlier discoveries already count. Use the 35 goals here to match your in-game totals, then confirm this gold on PS5."],
["Cunning Stunts", "Pull off 250 different stunts.", 0.24, "Combine jumps, bridge flights, knife flights and base jumps. Keep going to 300 for A Long Road.", "stunts",250,"Stunts"],
["Master of None", "Sample all nine activity types.", 1.98, "Check fishing, hunting, golf, the range, pool, basketball, video games, a race win and a stunt under Progress → Activities.", "activities",9,"Activity types"],
["The Shootist", "Get gold in every shooting range event.", 2.81, "Review both ranges in Progress → Activities. The 42 gold medals also count toward A Long Road.", "range",42,"Gold medals"],
["Top Fun", "Win a drone race at each of the 14 venues.", 1.06, "Track locations here. For A Long Road you’ll also need all three trials at each location, for 42 total.", "venues",14,"Venues won"],
["Earn Cash, Not Kudos", "Win 20 distinct races.", 3.37, "Check race groups under Progress → Activities → Racing. A Long Road needs 30 different wins.", "races",20,"Race wins"],
["Baited My Tackle", "Outfish Cal in his challenge.", 38.43, "Check your messages in Chapter 1. Cal’s invitation points to the fishing spot west of Key Lento."],
["Stick Fiddler", "Finish one arcade game.", 6.39, "Try a game on the TV at home. For A Long Road you only need to start each of the four games, but this trophy requires finishing one."],
["Road to Rehabilitation", "Finish Andy’s mission series.", 21.23, "Play as Lucia in Chapter 3 and watch for Andy’s call. Her text will point you to Belville.", "andy",5,"Andy's missions"],
["This Was No Boat Accident", "Finish Kenton’s mission series.", 17.49, "Look for KR in Key Lento. The treasure dives also advance Kenton’s sets and underwater discoveries on the 100% checklist."],
["The Lone Rider", "Finish Billy’s mission series.", 17.95, "Look for the Thrillbilly Mudclub in Kelly County during Chapter 2.", "billy",5,"Billy's missions"],
["Strangers & Freaks", "Finish eight different stranger storylines.", 2.45, "The counter tracks full storylines. Check the PS5 trophy for credit after each one. Named contacts like Billy and Andy have separate trophies.", "strangers",8,"Storylines"],
["Supply & Demand", "Finish Randy’s mission series.", 6.45, "Randy’s Wish List appears on the map under Robberies in Chapter 3. Use it to check the 16 deliveries before finishing his story.", "randy",16,"Cars delivered"],
["Spin On This!", "Finish Tyrone’s mission series.", 12.09, "Check the purple markers in Vice City as Jason in Chapter 3. Tyrone’s missions are specific to Jason."],
["Positive Mental Attitude", "Visit every required meditation spot.", 2.83, "Look under Progress → Collections → Exploration. Visit the marked spots with both characters. The optional Chapter 1 session at home isn’t required."],
["Fair Game", "Complete a unique animal hunt for Bret.", 3.76, "Look for Bret’s text as Jason in Chapter 2. Check his Target Decks and Snapmatic requests."],
["Don’t Touch My Deck", "Collect three complete card sets.", 0.57, "Track complete sets, not individual cards. You’ll need 15 sets for A Long Road.", "cards",3,"Complete sets"],
["You WAiNKer!", "Scan 100 locations with WAiNK.", 0.49, "Look for landmarks, sculptures, curiosities, billboards and tags. The location count is separate from vehicle scans.", "scans",100,"Locations"],
["One Last Thing", "Finish any 50 challenges.", 0.26, "Pick from 80 challenges under Progress → Challenges. Keep going to 70 for A Long Road.", "challenges",50,"Challenges"],
["Hot Together", "Shake off a four-star wanted level with your partner.", 32.53, "Free roam as a pair becomes available in Chapter 2. Both characters need to be together for this objective."],
["Retail Therapy", "Hit three shops together in one uninterrupted chase.", 6.08, "A single wanted level must stay active across all three shops. Check this after unlocking paired free roam."],
["Whip It Good", "Find 100 different vehicles.", 63.84, "Use the phone scanner on new vehicles as you travel. Boats and aircraft also contribute to the base-model collection.", "vehicles",100,"Vehicles discovered"],
["Gunslinger", "Record five takedowns in one Combat Focus session.", 5.13, "This is a single-session objective. Separate activations don’t add together."],
["Catch Me If You Can", "Take off in a passenger jet at VCIA.", 4.32, "The game checks for a passenger flight at a terminal. Small private aircraft don’t count."],
["Challenging Tank", "Complete the Rhino vehicle challenge.", 2.95, "Check the hidden PS5 trophy details for this vehicle-specific challenge."],
["Sneakthief", "Complete an undetected jewelry store job.", 11.57, "Jewelry jobs become available during Chapter 3. Check the quest log for Yasmani."],
["Maximum Withdrawal", "Get away after five bank vault jobs.", 3.16, "Vault jobs open up in Chapter 4. Count successful escapes here. A Long Road tracks all eight vault locations separately.", "vaultJobs",5,"Successful jobs"],
["A Classic Blitz Play", "Finish an armored truck job and get away.", 6.67, "The Chapter 4 optional mission that introduces bank vaults can also count for this trophy."],
["The Goodtime State", "Reveal the entire map of Leonida.", 2.21, "Look for any dark gaps along the edges of the map. Flying makes it easier to cover long stretches."],
["Pest Control", "Clear one operation for each of the nine gangs.", 7.84, "Check Progress → Gangs. Log each gang only once here. The 100% list counts individual operations instead.", "gangs",9,"Different gangs"],
["In The Beginning…", "Have a cocktail overlooking Ocean Beach.", 5.11, "Head to the Ocean View rooftop bar and enjoy an Apple Martini by the counter."],
["Capital Offense", "Make a classic exit through a showroom window.", 13.38, "Look for the blue Banshee in the south of Vice City after Randy’s Chapter 3 introduction."],
["Let’s Go Bowling", "Collect all three key valuables at Kingpin Bowling.", 42.58, "The venue is in Port Gellhorn. Check that the operation lists all three valuables before you leave.", "bowling",3,"Key valuables"],
["Personal Best", "Max out both characters’ strength at the same time.", 20.29, "Check both strength meters in the Jason & Lucia menu. Train both characters once you can switch between them."],
["Actions Speak Louder", "Log 500 actions that affect your criminal profile.", 5.28, "Turn on Criminal Profile updates under HUD Notifications. Actions in either direction count.", "actions",500,"Profile changes"],
["Bad Luck, I Guess", "Revisit Lucia’s payday loan job and leave on foot.", 4.45, "Return as Lucia after Chapter 3’s Credit Check. It needs to be the location from the prologue."],
["The Truth Is Out There", "Trigger the UFO encounter in Kelly County.", 27.73, "Travel alone near Starlet Motel after 2 a.m. Look for a blinking car to the northwest. The encounter can take several visits."],
["Ten Pin", "Finish the timed melee drive-by challenge.", 3.09, "The game checks for ten in a single 60-second window."],
["Dime on the Dollar", "Launder $250,000 in marked bills via contacts.", 17.23, "Use the cumulative marked-bills figure in your stats. This is the same target as on the 100% checklist.", "bills",250000,"Marked bills"],
["Treat Yo Self", "Spend a combined $100,000 in shops.", 41.62, "Spending across different stores counts together, including car modifications and tattoos.", "spending",100000,"Total spent"],
["Little Boxes", "Buy all eight garages.", 14.96, "Look for the real estate app in Chapter 2. The eight purchasable garages cost $160,000 altogether. Free garages don’t count.", "garages",8,"Garages bought"],
["On the Spot", "Add ten vehicles to Scooter Bros.", 14.36, "The app arrives during Chapter 2. Buy extra garage space if you run out of registration slots.", "registered",10,"Vehicles registered"]
];
const grades = ['Platinum','Gold','Silver','Bronze'];
const groups = ['Completion','Story','Activities','Side missions','Exploration','Challenges','Robberies','Miscellaneous'];
const categories = [0,1,1,1,1,1,1,1,1,1,1,1,1,0,2,2,2,2,2,2,2,3,3,3,3,3,3,4,3,4,4,5,5,6,4,5,7,7,6,6,6,4,6,7,7,6,5,5,6,4,5,6,7,7,7];
const trophies = data.map(([name,objective,rarity,tip,key,goal,unit],id)=>({
  id,name,objective,rarity,tip,key,goal,unit,category:groups[categories[id]],
  grade:id===0?0:[6,13].includes(id)?1:[14,16,24,29,30,39].includes(id)?2:3,
  secret: (id>0 && id<=12) || (id>=21 && id<=26 && id!==24) || [28,36,37,43,44,45,46,47,48,49,50].includes(id)
}));
const sets = [
  ['Story & tasks',[
    ['story','Finish the main story',1],
    ['tasks','Optional tasks',100],
    ['operations','Gang operations cleared',39],
    ['banks','Bank jobs completed',22],
    ['loans','Payday loan jobs completed',7],
    ['smash','Smash ’n’ grabs completed',34,35],
    ['stickups','Different stick-ups completed',50,91],
    ['narcotics','Narcotics fenced',100000],
    ['jewelry','Jewelry fenced',100000],
    ['bills','Marked bills fenced',250000],
    ['vaults','Vaults hit',8],
    ['fenced','Vehicles fenced',200000]
  ]],
  ['Exploration & activities',[
    ['kenton','Kenton sets',5,7],
    ['cards','Complete card sets',15,18],
    ['scans','WAiNK location scans',100,108],
    ['dives','Underwater discoveries',33],
    ['books','Magazines, books and comics',30,34],
    ['meditation','Meditations',15,18],
    ['flamingos','Cocaine flamingos destroyed',100,125],
    ['playlists','Unique playlists',2],
    ['styles','Styles discovered',70,79],
    ['races','Different races won',30,40],
    ['racegold','Race challenge golds',10,13],
    ['range','Shooting range golds',42],
    ['games','Video games played',4],
    ['pool','Pool opponents beaten',5,7],
    ['golf','Mini golf courses played',2,3],
    ['hoops','Different basketball hoops scored on',90,100],
    ['drone','Drone time trials',42],
    ['stunts','Stunts',300,397],
    ['challenges','Challenges',70,80],
    ['decks','Bret’s Target Decks',15]
  ]],
  ['Discovery',[
    ['models','Base vehicle models scanned',200,277],
    ['equipment','Standard issue weapons found',50,66],
    ['animals','Animals studied',100,255]
  ]]
];
const tasks = sets.flatMap(s=>s[1]);
const goals = Object.fromEntries([...trophies.filter(t=>t.key).map(t=>[t.key,t.goal]), ...tasks.map(([key,,goal])=>[key,goal])]);
const links = {
  list: 'https://www.exophase.com/game/grand-theft-auto-vi-psn/trophies/',
  guide: 'https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap/',
  requirements: 'https://www.powerpyx.com/gta-6-100-completion-checklist-guide/',
  checklist: 'https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist',
  art: 'https://www.igrandtheftauto.com/gta6/images',
  game: 'https://www.rockstargames.com/VI'
};

export { trophies, grades, groups, sets, tasks, goals, links };
