/**
 * Flood safety wording: the earlier words → the clearer ones shown in their place (lib/safer-words.ts puts them in as a
 * page is built).
 *
 * Sanity still holds the old words and wins over lib/data, so they are matched exactly and swapped. An editor's new
 * wording is left alone, which also means that an old line shows again if somebody changes another word in it. So
 * correct the line in /cms too. Once it is corrected there, its entry here can go.
 *
 * A blank line (\n\n) in the new words starts a new paragraph, or a new item in a list. A link or bold words stay where
 * the new words repeat them. New words never hold old ones, so text that is already safe stays as it is.
 *
 * Sources, read December 26, 2026:
 * - Water and electricity: https://www.cdc.gov/floods/safety/reentering-your-flooded-home-safety.html
 *   https://media.alexandriava.gov/archives/news/2019/07-08/110522/archive.html
 *   https://www.fairfaxcounty.gov/fire-ems/frozen-water-pipes (when to call the fire department)
 *   https://www.cpsc.gov/Newsroom/News-Releases/2024/CPSC-Urges-Flood-Victims-to-Take-Steps-to-Prevent-CO-Poisoning-Electrocution-Explosion-and-Fires
 * - Gas: https://dcpsc.org/Consumers-Corner/Information/Natural-Gas-Leaks.aspx
 * - Pumping out a basement: https://www.fema.gov/print/pdf/node/352052
 * - Flood water: https://www.epa.gov/natural-disasters/flood
 *   https://www.vdh.virginia.gov/news/public-relations-contacts/severe-weather-preparedness/post-storm-cleanup/
 * - Wet ceilings: https://www.redcross.org/get-help/disaster-relief-and-recovery-services/home-structural-elements.html
 * - Asbestos and lead: https://www.epa.gov/asbestos/protect-your-family-exposures-asbestos
 *   https://www.epa.gov/lead/lead-safe-renovations-diyers
 * - Digging: https://va811.com/homeowners/homeowners-faq/ https://mgaleg.maryland.gov/2026RS/Statute_Web/gpu/12-124.pdf
 *   https://code.dccouncil.gov/us/dc/council/code/sections/34-2704
 */
const POWER = "Turn off the power only if you can reach the breaker from a dry spot and the panel itself is dry; if not, call an electrician or your electric company.";
const FIRE = "If water is getting into outlets, lights or the panel, call the fire department.";
const STAY_OUT = "If water is near outlets, cords, appliances or the panel, stay out of it.";
const PLUGGED_IN = "Don’t touch wet electronics that are still plugged in.";
const WHILE_YOU_WAIT = `${STAY_OUT} ${POWER} If it’s safe, stop the water source and move valuables up off the floor. ${PLUGGED_IN}`;
const LEAVE_OFF =
  "If water reached outlets, cords, appliances or the panel, leave the power off until an electrician has checked it. Don’t restart a furnace, water heater or other appliance that got wet until a professional has checked it.";
const QUICK_ANSWER =
  "Look before you step in. If no water is near anything electrical, close the main shut-off valve right away (usually where the line enters the house, in the basement or utility room). " +
  "If water is near outlets, lights, cords, appliances or the panel, stay out of it. Turn off the power only from a dry spot, and only if the panel itself is dry; if you can’t, call an electrician or your electric company. Close the valve too, if you can get to it without stepping in that water.";

export const SAFER_WORDS: readonly (readonly [old: string, now: string])[] = [
  // Burst pipe article
  ["Minute 0–10: Stop the water", "Minute 0–10: Check for electrical danger, then stop the water"],
  [
    "Shut off the main water valve — usually near where the line enters the house, in the basement or utility room. If the burst is at a single fixture and you know its local shut-off, use that instead. Then turn off electricity to any area where water is near outlets, appliances, or the panel.",
    "Look before you step in. If no water is near outlets, lights, cords, appliances or the electrical panel, go straight to the main water valve and shut it off. It is usually near where the line enters the house, in the basement or utility room. If the burst is at a single fixture and you know its local shut-off, use that instead.\n\n" +
      `If water is near anything electrical, stay out of it. Turn off the power first, but only if you can reach the main breaker from a dry spot and the panel itself is dry. If you can’t, call an electrician or your electric company. ${FIRE} Close the valve in the meantime if you can get to it without stepping in that water; if you can’t, call a plumber or your water company.`,
  ],
  // The same line, in case the paragraph around it was edited
  ["Then turn off electricity to any area where water is near outlets, appliances, or the panel.", `${STAY_OUT} ${POWER}`],
  [
    "Move electronics, documents, photographs, and upholstered furniture out of the wet area or up onto blocks.",
    `Stay out of water that is near anything electrical. ${PLUGGED_IN} Where it’s safe, move documents, photographs, dry electronics, and upholstered furniture out of the wet area or up onto blocks.`,
  ],
  [
    "Towels and a wet/dry vacuum help with shallow water, but skip three things:",
    `${LEAVE_OFF}\n\nIf everything electrical stayed dry, towels and a wet/dry vacuum help with shallow water. Never use a plug-in vacuum, fan or dehumidifier while standing in water. And skip three things:`,
  ],
  // Its "Quick Answers", which are only in Sanity. The second line is for an answer that was cut into paragraphs.
  ["Stop the water. Close the main shut-off valve, usually where the line enters the house in the basement or utility room.", QUICK_ANSWER],
  ["Close the main shut-off valve, usually where the line enters the house in the basement or utility room.", QUICK_ANSWER],
  ["Every other step comes after the water stops.", FIRE],
  ["Only if water is kept away from power.", "Not if water is near outlets, cords, appliances or the panel. Stay out."],
  ["Turn off electricity to any area where water is near outlets, appliances or the panel.", POWER],
  ["After that, move electronics, papers, photos and upholstered furniture out of the wet area or up onto blocks.", `After that, where it’s safe, move papers, photos, dry electronics and upholstered furniture out of the wet area or up onto blocks. ${PLUGGED_IN}`],

  // "What should I do while I wait?" on the home page, the emergency page and the city pages
  ["If it’s safe: stop the water source, turn off electricity to affected areas, and move valuables up off the floor.", WHILE_YOU_WAIT],
  ["If it’s safe: stop the water source, turn off electricity to affected areas, and move valuables up.", WHILE_YOU_WAIT],

  // Emergency page, the steps (lib/safer-words.ts also puts this one first, under a new title)
  ["Turn off electricity to wet areas — never step into water near outlets.", `${STAY_OUT} ${POWER}`],
  ["Shut off the main water supply if the source is a pipe or appliance.", "If the source is a pipe or appliance, shut off the main water valve, if you can get to it without stepping in water near anything electrical."],
  ["Lift furniture, electronics, and belongings up off the wet floor.", `Lift furniture and belongings off the wet floor. ${PLUGGED_IN}`],

  // Alexandria page
  ["If it’s safe, shut off the water at the main valve and turn off electricity to affected areas.", `${STAY_OUT} ${POWER}\n\nShut off the water at the main valve, if you can get to it without stepping in water near anything electrical.`],
  ["Move valuables, electronics, and furniture out of the water’s path.", `If it’s safe, move valuables and furniture out of the water’s path. ${PLUGGED_IN}`],

  // Flooded basement guide
  [
    "Before you step into the water, stop. If the water is anywhere near",
    "If you smell gas, leave right away. Don’t touch light switches, the breaker or anything electrical, and don’t use your phone until you’re a safe distance outside. Then call 911 and your gas company, and don’t go back in until they say it’s safe.\n\nBefore you step into the water, stop and look. If the water is anywhere near",
  ],
  [
    "If you can safely reach your main breaker from a dry location, shut off power to the basement. If you can’t reach it without standing in water, call an electrician or your utility.",
    `If you can safely reach your main breaker from a dry location, and the panel itself is dry, shut off power to the basement. If you can’t, call an electrician or your electric company. ${FIRE}`,
  ],
  ["If the flooding is severe or you smell gas, leave the house and call for help from outside.", "If the flooding is severe, leave the house and call for help from outside."],
  ["If it’s a plumbing leak, shut off your water at the main valve.", "If it’s a plumbing leak, shut off your water at the main valve, if you can get to it without stepping in water near anything electrical. If you can’t, call a plumber or your water company."],
  [
    " If it’s storm groundwater, there’s no valve to close; your priority shifts straight to extraction.",
    "\n\nIf it’s storm groundwater, there’s no valve to close. Don’t rush to pump out deep water: emptying a basement too fast can make the walls or floor collapse. Wait until water no longer covers the ground outside, and have a professional pump it out in stages, about a foot at first. If the water has come back the next day, it’s too early to pump more.\n\n" +
      "Never run a gasoline pump or generator in the house, basement or garage, or within 20 feet of a door, window or vent: the carbon monoxide can kill.",
  ],
  [
    "If the water is shallow and clean (from rain or a supply line, not sewage), you can begin moving undamaged items upstairs and pulling out what’s salvageable. For small amounts, a wet/dry shop vac and towels help.",
    "If the water is shallow, came from a clean supply line, and never reached anything electrical, you can begin moving undamaged items upstairs and pulling out what’s salvageable. For small amounts, a wet/dry shop vac and towels help, but never use a plug-in vacuum, fan or dehumidifier while you’re standing in water.",
  ],
  [
    "That’s when you need professional water extraction.",
    `At that point you need professional water extraction.\n\nStay out of storm water that ran in from outside: it can carry sewage and chemicals. If you must go in, wait until an electrician or your electric company says the power is safely off. Then wear rubber boots, rubber gloves and goggles, and keep the water off any cuts.\n\n${LEAVE_OFF}`,
  ],
  [
    "For a small amount of clean water, you can remove items, extract with a wet/dry vac, and run fans and a dehumidifier. But anything more than an inch,",
    "Do it yourself only if it’s a small amount from a clean supply line that never reached outlets, cords, appliances or the panel. Then you can remove items, extract with a wet/dry vac, and run fans and a dehumidifier, but never while standing in water. If water reached anything electrical, leave the power off until an electrician has checked it. Storm water that ran in from outside, anything more than an inch,",
  ],

  // Why a basement floods when it rains
  [
    "re-grade so the ground drops about six inches over the first ten feet away from the foundation.",
    "re-grade so the ground drops about six inches over the first ten feet from the foundation. Before any digging, contact 811 so buried lines can be marked: at least three working days ahead in Virginia and Maryland, and four in DC.",
  ],
  ["Re-grade soil to slope away from the house", "Contact 811, then re-grade the soil to slope away from the house"],

  // The pages below are only in Sanity.
  // Potomac: a sewage backup, and a wet ceiling
  [
    "Avoid touching the water or anything soaked in it without protection",
    "Don’t step into water near outlets, cords or appliances, even for a photo. Turn off the power only if you can reach the breaker from a dry spot and the panel itself is dry; if not, call an electrician or your electric company\n\n" +
      "If you have to touch anything the sewage reached, wear rubber boots, waterproof gloves and goggles, and wash with soap and clean water afterward",
  ],
  [
    "A sagging, soft or stained ceiling is a sign the water got into the material, not just onto it.",
    "A sagging, soft or stained ceiling means the water got into the material, not just onto it. If it sags or bulges, stay out from under it and keep others away. It can come down. Have a professional check it.",
  ],

  // House water damage: British words that an American reader may not know, and a dry panel
  ["keep away from wet electrics", "keep away from wet outlets, cords and appliances"],
  [
    "Turn off the water at the stopcock if the problem is a burst pipe, a leaking appliance or a failed fitting.",
    "If the problem is a burst pipe, a leaking appliance or a failed fitting, turn off the main water valve, if you can get to it without stepping in water near anything electrical.",
  ],
  ["Keep away from wet sockets, appliances and light fittings.", "Keep away from wet outlets, appliances and light fixtures."],
  [
    "If water has reached electrics, do not touch them, and only switch off power at the consumer unit if you can reach it safely from a dry spot.",
    "If water has reached anything electrical, do not touch it. Turn off the power at the breaker panel only if the panel is dry and you can reach it from a dry spot; if not, call an electrician or your electric company.",
  ],
  ["whether it has reached the electrics", "whether it has reached anything electrical"],
  ["Whether water has reached any electrics", "Whether water has reached anything electrical"],

  // Residential water damage: the same
  ["First, make sure everyone is safe, then stop the water at its source if you can.", "First, make sure everyone is safe. Then stop the water at its source, if you can do it without stepping in water near anything electrical."],
  ["Most homes have a main stopcock or shut-off valve.", "Most homes have a main water shut-off valve."],
  ["If water is near sockets, appliances or the fuse box, do not touch them.", "If water is near outlets, appliances or the electrical panel, stay out of it and do not touch them."],
  [
    "Only switch off the electricity at the mains if you can reach it safely without standing in water.",
    "Turn off the power at the breaker panel only if the panel is dry and you can reach it from a dry spot; if not, call an electrician or your electric company.",
  ],
  [
    "Only if you can reach the fuse box or consumer unit safely without standing in or touching water.",
    "Only if the breaker panel is dry and you can reach it from a dry spot, without standing in or touching water.",
  ],
  ["If you cannot reach it safely, stay out of the affected area and do not touch any electrical items.", "If you can’t, stay out of the affected area, do not touch anything electrical, and call an electrician or your electric company."],

  // Water extraction cost
  ["Stop the water source if you can, for example by shutting off the main water valve.", "Stop the water source, for example by shutting off the main water valve, if you can do it without stepping in water near anything electrical."],
  ["Turn off power to the area only if you can do so safely.", POWER],
  ["Move furniture, rugs, electronics and important papers out of the wet area if it is safe.", `If it is safe, move furniture, rugs, dry electronics and important papers out of the wet area. ${PLUGGED_IN}`],
  [
    "do not start removing walls or flooring yourself before the damage has been documented.",
    "do not start removing walls or flooring yourself. Document the damage first. In an older home, have the materials checked for asbestos and lead paint before anyone disturbs them.",
  ],
];
