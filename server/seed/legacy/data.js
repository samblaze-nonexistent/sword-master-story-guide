const heroes = [
{
id:1,
name:"Artemis",
faction:"Olympus",
element:"💧 Water - 🌞 Light",
class:"🏹 Archer",
role:"⚔ Burst DPS",
tier: "SS",
rating:"💙 SS tier",
best:"Story, Light Bosses",

tip:"I'm good against Light enemies with a full Archer team, although there are stronger options better than me!",  

  skills:[
    {
        name:"Blizzard Arrow",
        type:"Active",
        summary:"Artemis activates Moonlight Energy to summon Ice Arrows and temporarily increases her Crit Rate. Ice Arrows deal massive damage based on Artemis's Attack and Crit Damage.",
        note:""
    },

    {
        name:"Archery Master",
        type:"Passive",
        summary:"Increases Artemis's Attack Speed and Missile Penetration, as well as her Crit Rate and Crit Resist based on her Skill Level and Transcendence Stage.",
        note:""
    },

    {
        name:"Arrow of Goddess",
        type:"Passive",
        summary:"Increases Artemis's Crit Rate, Accuracy, and Crit Damage.",
        note:""
    },

    {
        name:"Moonlight Power",
        type:"Passive",
        summary:"Increases Artemis's Attack and Penetration based on her Level and Skill Level.",
        note:"Increases the Final Damage dealt to Light-type enemies and reduces the Final Damage taken from Light-type enemies."
    },

    {
        name:"Goddess of Hunt",
        type:"Passive",
        summary:"When Artemis is assigned to the party, increases the Crit Rate and Additional Damage against Normal Monsters of all party members, as well as Artemis's Additional Damage against Normal Monsters.",
        note:"Whenever anyone in the party defeats an enemy, Artemis's Attack increases. This effect has a maximum stack limit."
    }
],

image:"images/Artemisc.png"

},

{
id:2,
name:"Nera",
faction:"Demon empire",
element:"💧 Water",
class:"💕 Healer",
role:"💥 Burst DPS , Support",
tier: "A",
rating:"A tier",
best:" Almost every contents (except pvp)",
tip:`She's one of the strongest Burst DPS in the entire game.

Use her with a full healer team for maximum damage output.

Recommended Team:
• Selene / Miyu / Kasumi • Nera • Themis • Flora / Persephone`,
  skills:[
    {
        name:"Black Sunflower",
        type:"Active",
        summary:"Deals massive damage to the enemy in front based on Nera's Attack and Crit Rate. The attack is guaranteed to hit and deal critical damage.",
        note:"Afterward, grants all allies a shield based on Nera's Attack and increases the Attack and Monster Penetration of all party members for the same duration."
    },

    {
        name:"Confession",
        type:"Passive",
        summary:"Increases the Attack and Crit Rate of Healers in the party.",
        note:""
    },

    {
        name:"Repentance",
        type:"Passive",
        summary:"Reduces Nera's Evasion Rate and increases the Attack-type Active Skill Damage of all party members.",
        note:"Additionally increases the Attack-type Active Skill Damage of Healers in the party."
    },

    {
        name:"Penance",
        type:"Passive",
        summary:"Reduces Nera's Defense and increases the Accuracy of all party members.",
        note:"Also increases the Attack of Demon Realm party members."
    },

    {
        name:"Atonement",
        type:"Passive",
        summary:"Reduces Nera's Crit Resist and increases the Crit Damage of all party members.",
        note:"For every Healer assigned to the party, increases the Crit Rate of all party members."
    }
],
image:"images/nera.png"
},

{id:3,
name:"Metis",
faction:"Titans",
element:"💧 Water",
class:"🎇 Mage",
role:"⚔ Basic attack DPS,Support",
tier: "B",
rating:"B tier",
best:"Almost any contents (except pvp)",

tip:`She's really strong basic attack dps and it scales with her Dmg type active skill stats,  
  
although only recommended using her uf you have her on T10!`,  
skills:[
    {
        name:"Don't look!",
        type:"Active",
        summary:"Deals massive damage to enemies in front based on Metis's Attack. Afterward, increases the Attack and Crit Damage of all party members for the duration of the battle, up to a maximum stack limit.",
        note:"Metis becomes immobilized for a short time after using an Active Skill. However, if Athena is in the party, Metis will not be immobilized."
    },

    {
        name:"Oceanids",
        type:"Passive",
        summary:"Increases the Crit Damage of party members, with an additional increase for each Mage in the party.",
        note:"If there are 4 or more Mages in the party, the Crit Damage increase effect becomes even stronger."
    },

    {
        name:"Goddess of the beach",
        type:"Passive",
        summary:"Increases Metis's Attack-type Active Skill Damage for every Mage assigned to the party.",
        note:"If there are 4 or more Mages in the party, this effect is applied to all allies."
    },

    {
        name:"So Damp...",
        type:"Passive",
        summary:"Keeps Metis's Evasion Rate fixed. When her Active Skill hits, it stuns the target for a certain duration, ignoring Stun Immunity.",
        note:"Metis takes reduced damage for each Mage assigned to her party."
    },

    {
        name:"Mother of Wisdom",
        type:"Passive",
        summary:"Increases Metis's Attack-type Active Skill Damage.",
        note:"If there are 4 or more Mages in the party, Metis's Attack Speed increases, and each hit deals additional damage based on her Attack-type Active Skill Damage."
    }
],
image:"images/metis.png"

},

{id:4,
name:"Themis",
faction:"Olympus",
element:"☀️ Light",
class:"💕 Healer",
role:"support",
tier: "S",
rating:"🩷 S Tier",
best:"Almost every content (except pvp)",

tip:`She's really strong support against dark element Bosses !  
Also buff final attacks by alot if boss have passive stats are like ; ignore penetration,weakness:cain ,enhanced stun immunity !  
she also helps Nera by increasing her crit rate which nera hardly depends on to do huge nuks damage `,  
skills:[
    {
        name:"Declaration of Justice",
        type:"Active",
        summary:"Deals powerful damage to enemies in front based on Themis's Attack and Crit Rate, and electrocutes enemies for a set duration, dealing continuous damage.",
        note:"Using the Active Skill grants all party members a temporary shield based on Themis's Attack. If the enemy has Physical/Magic Defense, Enhanced Stun Immunity, Reaper, Ignore Penetration, or Weakness: Cain, increases the Attack and Crit Damage of all party members for a set duration."
    },

    {
        name:"Magna Carta",
        type:"Passive",
        summary:"Increases the Attack of Light-type party members.",
        note:"Light-type Healers assigned to the party additionally increase Defense and Health."
    },

    {
        name:"Legal Mind",
        type:"Passive",
        summary:"Increases the Final Damage taken by all party members from Water-type enemies.",
        note:"Reduces the Final Damage taken by all party members from Light and Dark-type enemies."
    },

    {
        name:"Principle of Guilt",
        type:"Passive",
        summary:"Increases the Final Damage dealt by all party members to Dark-type enemies.",
        note:"This effect becomes stronger as more Healer-class members are assigned to the party."
    },

    {
        name:"Presumption of Innocence",
        type:"Passive",
        summary:"Increases the Crit Rate of all party members, with the increase affected by their attributes, affiliations, and classes.",
        note:"The effect increases for each Light-attribute, Titan-class, and Healer-class party member. Also increases the Damage of all Attack-type Active Skills."
    }
],
image:"images/themis.png"

},

{id:5,
name:"Selene",
faction:"Titans",
element:"🟣 Dark - ☀️ Light",
class:"💕 healer",
role:"🛡️Sustain",
tier: "D",
rating:"D tier",
best:"Almost any contents (except pvp)",

tip:`She's one of the strongest sustain unit for almost any teams thanks to her huge final dmg reduction stats for whole team + thickest shield too !  
• Not to mention she's one of core member of Nera nuke team/Flora dot team as well  
• Note : She's normally dark element (which you'll use most, but she becomes light element if Cain is dark element which isn'st recommended cuz she won't be able to buff the final dmg reduction if she's light element.`,  
skills:[
    {
        name:"Radiant Moonlight, Peace of the Moonlight",
        type:"Active",
        summary:"Deals powerful damage to enemies in front and activates special effects sequentially. After using the Active Skill, Selene becomes inactive for a certain period.",
        note:"The effects rotate in order with each Active Skill use: ① Stuns the target when the skill hits, ignoring Stun Immunity. ② Resets Selene's Active Skill Cooldown. ③ Grants all allies a shield for a certain duration."
    },

    {
        name:"Noble Moonlight, Night Oath",
        type:"Passive",
        summary:"Selene's attribute changes based on Cain's attribute. She becomes Dark when Cain is Light, Light when Cain is Dark, and Dark for all other Cain attributes.",
        note:"Grants beneficial effects to all allies based on Selene's attribute, scaling with her Transcendence Stage. Light: increases Final Damage dealt by allies. Dark: reduces Final Damage received by allies."
    },

    {
        name:"Eternal Moonlight, Dream World",
        type:"Passive",
        summary:"Reduces Selene's Skill Cooldown and allows her to recover her Health when taking fatal damage.",
        note:"The fatal-damage recovery activates only once per battle, but activates infinitely when Selene is in the 5th row. If all party members except Healers become unable to fight, the battle is considered a defeat."
    },

    {
        name:"Blissful Moonlight, Infinite Dawn",
        type:"Passive",
        summary:"For each allied Healer assigned to the party, increases Selene's Attack-type Active Skill Damage, up to a maximum stack limit.",
        note:"If there are 4 or more Healers, the Attack-type Active Skill Damage increase applies to all Healers except Cain, and Selene's Active Skill is changed to always deal Critical Damage."
    },

    {
        name:"Calm Moonlight, Chains of Eternal Sleep",
        type:"Passive",
        summary:"Increases the Attack of 3–4-star characters assigned to the party and grants special effects to Cain's skills.",
        note:"Summon Demon Sword: increases all allies' Attack temporarily. Ultimate Strike: reduces the target's Defense temporarily. Self Heal: restores all allies' Health and removes Selene's inaction state. Lightning: stuns the hit target, ignoring Stun Immunity. Slash: reduces the target's Crit Resist, up to a maximum stack limit; this reduction remains even if Cain dies."
    }
],
image:"images/selene.png"

},
{id:6,
name:"Nike",
faction:"Olympus",
element:"☀️ Light",
class:"🏹 Archer",
role:"⚔ Basic attack DPS,Support,Sustain",
tier: "S",
rating:"🩷 S tier",
best:"Almost any contents",

tip:`She's the core support of the Archer team and also be dps if build properly!!`,  
skills: [
    {
        name: "Flash that Pierces Destiny",
        type: "Active",
        summary: "Deals damage to enemies in front and applies multiple harmful effects.",
        note: "While holding Avaris' Arrow, deals additional damage based on monster penetration. Grants a shield, inflicts Electric Shock that continuously damages the target and increases damage taken, and obtains Avaris' Arrow. When Cain or an allied Archer dies, Nike restores her health and gains a shield."
    },
    {
        name: "Arrow of Glorious Light",
        type: "Passive",
        summary: "Each hit deals additional damage to enemies based on Nike's evasion and has a chance to acquire Avaris' Arrow.",
        note: "Only one Avaris' Arrow can be held at a time. For every Olympus hero or Archer ally in the party, the evasion-based damage and chance to acquire Avaris' Arrow increase, up to their respective limits."
    },
    {
        name: "Blessing of the Promised Victory",
        type: "Passive",
        summary: "For every Olympus hero or Archer in the party, reduces the final damage taken by all allies while increasing their accuracy and monster penetration.",
        note: "The effect is enhanced when applied to Olympus heroes or Archers, and Nike's skill cooldown is reduced for each qualifying character."
    },
    {
        name: "Sanctuary that Dominates All Things",
        type: "Passive",
        summary: "Increases the attack of all allies in Hall of the Gods and Challenge Raid.",
        note: "The attack increase applies even when Nike is not assigned to the party. The effect is enhanced when the target is an Olympus hero or Archer."
    },
    {
        name: "Glory That Lights the Battlefield",
        type: "Passive",
        summary: "Increases the attack of all allies and their final damage dealt to enemies.",
        note: "The effect is greatly enhanced when applied to Olympus heroes or Archers."
    }
],
image:"images/nike.png"

},
{id:7,
name:"Kasumi",
faction:"Ancient Dragon",
element:"🌿 Leaf",
class:"🏹 Archer",
role:"⚔ Basic attack DPS,Sustain",
tier: "SS",
rating:"💙 SS tier",
best:"Almost any contents",

tip:`She's really a solid dps but for you'll need at least 4 Archer/Leaf character on the team (Mixing Archer with leaf character counts too!)

ALSO! She's one of few characters that gives team Damage Defense stats which basically absorbs enemies attack making your character survive longer if you are fighting against a slow attacking boss `,

 skills:[
    {
        name:"Qi Circulation",
        type:"Active",
        summary:"Deals powerful damage to enemies within range based on the number of Damage Defenses Kasumi possesses, then consumes all held Damage Defenses, up to a maximum limit.",
        note:"For every Leaf-type party member, Kasumi gains a certain number of Damage Defenses for a fixed duration."
    },

    {
        name:"Path of Immortality",
        type:"Passive",
        summary:"At the start of battle, Kasumi gains a certain number of Damage Defenses and gains additional Damage Defenses for each Leaf-type ally in the party.",
        note:"Every time the Active Skill is used, all allies except Kasumi gain Damage Defenses for a set duration for each Eastern Empire ally. This effect is increased for Archer-class allies."
    },

    {
        name:"Sinking in the Pond",
        type:"Passive",
        summary:"Increases Kasumi's Damage Taken. For every Archer or Leaf-type character in the party, increases Kasumi's Attack and Damage Amplification.",
        note:"If 4 party members are each either an Archer or Leaf-type character, Kasumi's increased Damage Taken is negated and this passive applies to all party members, including Kasumi."
    },

    {
        name:"Veiling Mist",
        type:"Passive",
        summary:"If there are 4 or more Archers or Leaf-type characters in the party, Kasumi deals additional damage based on her Attack with every hit.",
        note:"If 4 party members are each either an Archer or Leaf-type character, using Kasumi's Active Skill grants a Shield to all party members for a set duration."
    },

    {
        name:"Millennium Dragon",
        type:"Passive",
        summary:"Increases the number of Kasumi's attacks for every Archer assigned to the party.",
        note:"If there are 4 or more Archers in the party, using the Active Skill increases Kasumi's Attack Speed for a certain duration and guarantees Critical Damage on all her attacks."
    }
],

 image:"images/kasumi.png"

},
{id:8,
name:"miyu",
faction:"Eastern Empire",
element:"💧Water - 🔥 Fire - 🟣 Dark",
class:"💕 Healer",
role:"🛡️ Sustain",
tier: "F",
rating:"F tier",
best:"Bosses that fires projectiles to attack",

tip:`She's a good alternative of selene if your selene isn't t10`,  
skills:[
    {
        name:"Energy Extortion",
        type:"Active",
        summary:"Every time Miyu uses an Active Skill, increases her Final Damage Reduction and Defense, and restores her Health.",
        note:"The Final Damage Reduction and Defense increases have maximum stacking and application limits."
    },

    {
        name:"Enchanting Fox Orb",
        type:"Passive",
        summary:"Reduces Miyu's Damage Taken and reduces the number of enemy Missile Penetrations.",
        note:"Miyu receives all damage taken by the party."
    },

    {
        name:"Fox Talisman · Yin-Yang Harmony",
        type:"Passive",
        summary:"Increases Miyu's Crit Resistance based on her Skill Level and Transcendence Stage.",
        note:"Also reduces the Attack of all enemies."
    },

    {
        name:"Auspicious Fox Flame",
        type:"Passive",
        summary:"Increases Miyu's Health based on her Skill Level and Transcendence Stage, and makes all allies immune to the Rain Effect.",
        note:"When forming a Raid or World Boss party with Miyu, reduces the damage taken by all party members from Fire-type enemies based on her Skill Level and Transcendence Stage."
    },

    {
        name:"Nine-Tailed Fox",
        type:"Passive",
        summary:"Increases Miyu's Defense and Evasion Rate based on her Skill Level and Transcendence Stage. Also increases her Defense based on her Transcendence Stage.",
        note:"Each time an enemy is killed, Miyu's Defense increases and has a maximum stack limit."
    }
],
image:"images/miyu.png"

},

{id:9,
name:"Athena",
faction:"Olympus",
element:"🔥 Fire - 💧 Water - 🌿 Leaf",
class:"🎇 Mage",
role:"Support",
tier: "F",
rating:"F tier",
best:"Team with Metis / Early game penetration buffing",

tip:`She's really a decent source of penetration in the early game since she's a free character !

And she's a must have character for Metis team which does a huge amout DMG!!`,

 skills:[
    {
        name:"God Blast",
        type:"Active",
        summary:"Emits a ray of divine light that deals powerful damage to an enemy, stuns the target, and recovers the Health of all allies.",
        note:"Against Leaf-type enemies, deals greatly increased damage. The Health recovery effect increases for every Mage assigned to the party."
    },

    {
        name:"Blessing of War",
        type:"Passive",
        summary:"Increases Athena's Attack.",
        note:"If there are 4 or more Mages assigned to the party, reduces the damage taken by Cain and allied Mages."
    },

    {
        name:"Pressure",
        type:"Passive",
        summary:"When Athena is assigned to the party, increases the Penetration of all party members.",
        note:""
    },

    {
        name:"Mana Explosion",
        type:"Passive",
        summary:"Increases Athena's Crit Damage.",
        note:""
    },

    {
        name:"Goddess of Wisdom",
        type:"Passive",
        summary:"When Athena is assigned to the party, increases the Attack of all Mages, including herself.",
        note:"If Cain takes fatal damage, restores all of Cain's Health and grants him Blessing of Wisdom based on Athena's Attack. Blessing of Wisdom activates only once per battle and does not activate if Athena is defeated."
    }
],

image:"images/Athena.png"

},
{id:10,
name:"Eos",
faction:"Titans",
element:"☀️ Light - 🟣 Dark",
class:"⚔️ Warrior",
role:"⚔ Basic attack DPS, Sustain",
tier: "D",
rating:"D tier",
best:"Almost any contents (except pvp)",

tip:`She's one of the strongest basic attack dmg dealer out there , and her dmg scales with Penetration stats and with HP% too if she's using her signature weapon!!`,  
skills: [
    {
        name: "Dawn Blooming from Darkness",
        type: "Active",
        summary: "Deals massive damage to enemies within range, reduces their attack and defense, and grants Chains of Reincarnation to all allies.",
        note: "If an ally with Chains of Reincarnation takes fatal damage, the effect activates, fully restores their health, and grants them a shield. Each ally can possess the effect once."
    },
    {
        name: "The Border Between Dawn and Dusk",
        type: "Passive",
        summary: "Eos' skills scale with her transcendence stage and provide different beneficial effects depending on her attribute. As Dawn Light, Eos gains increased final damage and damage amplification for every allied Warrior. As Dusk Dark, Eos takes damage on behalf of the entire party and gains increased damage reduction for every allied Warrior.",
        note: ""
    },
    {
        name: "Chains of Dawn Illuminating Darkness",
        type: "Passive",
        summary: "Reduces Eos' attack speed but causes every hit to deal additional damage based on her penetration.",
        note: "If the party contains all five attributes or enough Warriors, using an active skill temporarily increases Eos' attack speed, but continuously consumes a portion of her maximum health."
    },
    {
        name: "Blessing of the Calm Dawn",
        type: "Passive",
        summary: "If all allies other than Cain are Warriors or Titans, using an active skill grants Eos a powerful shield based on her health and monster penetrations.",
        note: "When assigned to the party for Raid or World Boss battles, all party members take reduced damage from Light-type enemies."
    },
    {
        name: "Oath of Light and Darkness",
        type: "Passive",
        summary: "For every allied Warrior, increases Eos' health and defense and activates different effects based on her attribute.",
        note: "As Dawn Light, greatly reduces Eos' skill cooldown and guarantees critical damage on all attacks. As Dusk Dark, using her active skill prevents Eos from attacking and makes her defenseless temporarily, but stuns the target while ignoring stun immunity."
    }
],
image:"images/eos.png"

},
{id:11,
name:"Ananke",
faction:"Olympus",
element:"💧 Water",
class:"🎇 Mage",
role:"water team support & Sustain",
tier: "S",
rating:"🩷 S tier",
best:"Against water and light boss ",

tip:`She's the core full water team , and even out of water team she's still outstanding because she makes everyone do increased dmg to water and light element opponents, and of her unique function is she increases your shield cap depending on transcend Lv !!`,  
skills:[
    {
        name:"Final Arbitration",
        type:"Active",
        summary:"Deals powerful damage to enemies within range based on the number of Defenses Ananke possesses.",
        note:"Grants all allies a protective shield based on Ananke's number of Defenses for a set duration. This effect has a maximum duration."
    },

    {
        name:"Arbiter of Fate",
        type:"Passive",
        summary:"For every Water-type character in the party, reduces Ananke's Skill Cooldown and reduces the Final Damage taken by all allies.",
        note:""
    },

    {
        name:"Eternal Echo",
        type:"Passive",
        summary:"Adding Ananke to the party increases the Attack of all Water-type allies.",
        note:"If all party members are Water-type characters, increases the Attack of all allies."
    },

    {
        name:"Cycle of Memories",
        type:"Passive",
        summary:"Grants Ananke Damage Defense.",
        note:"Extends the battle time by 100 seconds in Hall of the Gods."
    },

    {
        name:"Inevitable Outcome",
        type:"Passive",
        summary:"When Ananke is added to the party, increases the Final Damage dealt by all allies to Water and Light-type enemies.",
        note:"Also increases the Shield Cap of all allies. The Shield Limit effect is not affected by Skill Level increases."
    }
],
image:"images/ananke.png"

},
{id:12,
name:"Rhea",
faction:"Titans",
element:"🌍 All",
class:" 🏹 Archer",
role:"Support, Sustain",
tier: "SS",
rating:" 💙 SS tier",
best:"Archer team , PvP",

tip:`Good support and sustain for archer team , also is versetile in terms of elements since hers matches with Cain's element`,  
skills: [
    {
        name: "Eternal Punishment",
        type: "Active",
        summary: "Deals damage to an enemy based on Rhea's attack-type active skill damage and monster penetration."
    },
    {
        name: "False Omphalos Stone",
        type: "Passive",
        summary: "For every Archer assigned to the party, reduces Rhea's skill cooldown and increases her number of attacks based on cooldown reduction.",
        note: "Rhea's attacks gain additional damage based on different offensive and defensive stats. Her first hit scales with crit rate and additional damage against normal monsters. Her second hit scales with accuracy and crit resistance. Her third hit scales with crit damage and additional damage against boss monsters. The additional damage multiplier has a maximum limit."
    },
    {
        name: "Endless Great Sadness and Grief",
        type: "Passive",
        summary: "Activates different environmental effects on all enemies when Rhea uses her active skill, depending on her formation position.",
        note: "In the 2nd Row, applies Burn, deals continuous fixed damage based on Rhea's defense, and reduces enemy recovery. In the 3rd Row, applies Rain and deals continuous damage based on Rhea's attack and accuracy. In the 4th Row, applies Deadly Poison, deals continuous fixed damage based on additional damage against normal monsters, and reduces enemy final damage. In the 5th Row, applies Electric Shock, deals continuous damage based on additional damage against boss monsters, and increases the final damage enemies take."
    },
    {
        name: "Cronus' Six Children",
        type: "Passive",
        summary: "Rhea changes to the same attribute as Cain and grants Cain and allied Archers damage defenses in PvP.",
        note: "Rhea's active skill gains additional effects based on the party's attribute, with the effects becoming stronger when enough Archers are assigned. Fire blocks incoming damage for all allies. Water grants allies a shield based on Rhea's defense. Leaf continuously restores Rhea's health. Light reduces the final damage taken by allies. Dark restores health and grants a shield when an ally dies."
    }
],
image:"images/rhea.png"

},
{id:13,
name:"Chaos",
faction:"Demon Empire",
element:"🌍 All",
class:" 🎇  Mage",
role:"Support, Sustain, Burst dps , Basic attack dps",
tier: "SS",
rating:"💙 SS Tier",
best:"Mono element teams, PvP",

tip:`Decent support , sustain and dmg dealing passive for a character that can change into element matching with Cain's element , she becomes different types of roles depending on which slot you're placing her , although she's mostly usable on high Transcend lv`,  
 skills: [
    {
        name: "Endless Desire and Chaos",
        type: "Active",
        summary: "Deals damage to an enemy based on Chaos' additional attack-type active skill damage.",
        note: "If the target has a status effect such as Burn, Hemorrhage, Deadly Poison, Electric Shock, or Curse, deals additional damage based on monster penetration."
    },
    {
        name: "Chains of Destruction",
        type: "Passive",
        summary: "Each hit deals additional damage based on Chaos' additional damage against boss monsters."
    },
    {
        name: "Curtain of Madness",
        type: "Passive",
        summary: "When using an active skill, grants all allies a shield based on health and monster penetration."
    },
    {
        name: "Twisted Desire",
        type: "Passive",
        summary: "Chaos changes to the same attribute as Cain.",
        note: "If all allies share the same attribute, increases the final damage of all allies. Grants additional effects based on the party's attribute: Fire increases penetration, Water increases health, Leaf increases attack-type active skill damage, Light increases additional damage against boss monsters, and Dark increases attack. Effects are amplified when the target is a Mage."
    },
    {
        name: "Endless Corruption",
        type: "Passive",
        summary: "Grants different effects depending on Chaos' formation position.",
        note: "In the 2nd Row, reduces final damage taken by all allies based on the number of Mages. In the 3rd Row, greatly increases attack-type active damage and allows Summon Demon Sword to reset the active skill cooldown, but causes Chaos to become inactive for a period when using the active skill in certain game modes. In the 4th Row, increases attack speed and number of attacks. In the 5th Row, reduces skill cooldown and increases monster penetration."
    }
],

image:"images/chaos.png"

},
  {id:14,
    name:"Gilt",
    faction:" Ancient Dragon",
    element: "☀️ Light",
    class: " ⚔️ Warrior",
    role:"Support,Basic attack dps ",
    tier: "A",
    rating:"A Tier",
    best: " Dragon team , territory , good buffer as warrior",

    tip:`Her kit is mainly based around having Ancient Dragon faction. Well you still use her as final attack support without dragons. But with 3 dragons (including herself) on team she buff crit dmg of all by huge amount and she starts doing decent amout of damages ! And she's pretty solid dps for f2p as she doesn't scale with Tc much.`,
skills: [
    {
        name: "Operation Twist",
        type: "Active",
        summary: "Consumes all damage defenses possessed by Gilt, then increases the attack and crit damage of all party members for a duration."
    },
    {
        name: "Ratchet Effect",
        type: "Passive",
        summary: "Increases the attack of Light-type party members based on Gilt's attack-type active skill damage."
    },
    {
        name: "Syndicated Loan",
        type: "Passive",
        summary: "If enough party members are Ancient Dragons, greatly increases the crit damage of all party members."
    },
    {
        name: "Pareto Efficiency",
        type: "Passive",
        summary: "If there are no empty party slots, increases Gilt's number of attacks and causes every hit from Gilt to deal additional damage to enemies."
    },
    {
        name: "Sacrifice Ratio",
        type: "Passive",
        summary: "For every Light-type Warrior in the party, increases Gilt's Ancient Blessing."
    }
],
    image:"images/gilt.png"
  },
{id:15,
name:"Flora",
faction:" Olympus",
element:"🌿 Leaf",
class:" 💕 Healer",
role:"Support, DOT DPS",
tier: "F",
rating:"F Tier",
best:"Ghoul chest, Full healer team with Nera, Pvp",

tip:`She's one of the strongest dot damage dealer in the game, and is absolute monster in ghoul chest, just having her enough to really decent score in ghoul chest mode!

Also ! You can pair her with Nera because she buffs Nera's dmg output too!`,
 skills:[
    {
        name:"Aromatherapy",
        type:"Active",
        summary:"Grants all party members a shield based on Flora's Attack for a set duration and increases their Crit Rate and Attack.",
        note:"Inflicts the Deadly Poison status on the enemy, dealing continuous damage."
    },

    {
        name:"Habitat",
        type:"Passive",
        summary:"Increases the Attack of Healers assigned to the party.",
        note:"Increases the Health of Olympus allies and the Defense of Leaf-type allies."
    },

    {
        name:"Fleeting Beauty",
        type:"Passive",
        summary:"Reduces the number of enemy Missile Penetrations and increases the Penetration of all party members.",
        note:""
    },

    {
        name:"Path filled with flowers",
        type:"Passive",
        summary:"Grants all party members Damage Defense.",
        note:""
    },

    {
        name:"Flowers over Sweets",
        type:"Passive",
        summary:"Increases the Crit Rate of Leaf-type Olympus allies.",
        note:"Increases the Attack-type Active Skill Damage of Leaf-type Healers assigned to the party."
    }
],

image:"images/flora.png"

},

{id:16,
name:"Kana",
faction:" Elgrad",
element:"🔥 Fire",
class:" 🏹 Archer",
role:"Basic Atk dps, Burst dos",
tier: "F" ,
rating:" F Tier",
best:"Pvp",

tip:`She don't have much uses outside of PvP consider her having really old and outdated kit`,  
skills: [
    {
        name: "Deadly Assault Mode",
        type: "Active",
        summary: "Deals massive damage to enemies in front based on Kana's attack and the number of Archers or Fire-type characters in the party.",
        note: "Guaranteed to hit. When enough Archers are assigned to the party, this skill is guaranteed to deal critical damage."
    },
    {
        name: "Revolver Fanning",
        type: "Passive",
        summary: "Causes Kana to perform an additional basic attack and greatly increases her attack, additional damage against boss monsters, and critical damage.",
        note: "Kana's attack increases for every Archer assigned to the party."
    },
    {
        name: "Sniper",
        type: "Passive",
        summary: "Has a chance when attacking to deal additional damage to the enemy. The attack is guaranteed to hit and reduces the target's critical resistance.",
        note: "The critical resistance reduction can stack multiple times."
    },
    {
        name: "Ah... Please Stop...",
        type: "Passive",
        summary: "Blocks multiple instances of damage and reduces damage taken. Greatly reduces final damage taken from Leaf-type enemies.",
        note: ""
    },
    {
        name: "Machine Gun BBQ Party!",
        type: "Passive",
        summary: "Increases missile penetrations, attack-type active skill damage, and penetration.",
        note: "Machine Gun BBQ Party increases Kana's attack speed, greatly increases her attack and additional damage against normal monsters, and increases her final damage dealt to Leaf-type enemies for each allied Archer."
    }
],
image:"images/kana.png"

},

{id:17,
name:"Ares",
faction:" Olympus",
element:"☀️ Light - 🟣 Dark",
class:" ⚔️ Warrior",
role:"Haste Dps",
tier: "F",
rating:"🟤 F Tier",
best:"None",

tip:`One of the weakest dps out there .... Use him only if you don't have much characters...`,  
skills:[
    {
        name:"Military Power",
        type:"Active",
        summary:"Temporarily increases Ares's Attack Speed and Attack, and grants all allies a shield based on Ares's Attack.",
        note:"The shield's multiplier increases for every Warrior assigned to the party."
    },

    {
        name:"Warriors",
        type:"Passive",
        summary:"Blocks damage dealt to Ares a set number of times, increases his Attack, and grants War God's Blessing to all Warriors in the party.",
        note:"War God's Blessing blocks damage for all Warriors based on Ares's Transcendence Stage."
    },

    {
        name:"Immortality",
        type:"Passive",
        summary:"Increases Ares's Health and Crit Rate. Whenever anyone in the party defeats an enemy, increases the Attack of all party members, up to a maximum stack limit.",
        note:"If Ares is Light-type, reduces the Final Damage taken from Dark-type enemies. If Ares is Dark-type, reduces the Final Damage taken from Fire-type enemies."
    },

    {
        name:"Brave General",
        type:"Passive",
        summary:"Increases Ares's Attack and Crit Damage based on his Skill Level and Transcendence Stage.",
        note:"When attacking, Ares has a chance to deal additional damage based on his Attack."
    },

    {
        name:"Gae Bolg",
        type:"Passive",
        summary:"Increases Ares's Accuracy and Additional Damage against Boss Monsters.",
        note:"If Ares is Light-type, increases the Final Damage dealt to Dark-type enemies. If Ares is Dark-type, increases the Final Damage dealt to Fire-type enemies."
    }
],
image:"images/ares.png"

},

{id:18,
name:"Megumin",
faction:" Collab Character",
element:"🔥 Fire",
class:" 🎇 Mage ",
role:"Burst dps , Basic Atk dps",
tier: "B",
rating:"B Tier",
best:"None",

tip:`Outdated kit and not recommended to use her since there are many better option than her`,  

image:"images/megumin.png"

},
{id:19,
name:"Aqua",
faction:" Collab Character",
element:"💧 Water",
class:" 💕 Healer ",
role:"Support",
tier: "F",
rating:"🟤 F Tier",
best:"None",

tip:`Outdated kit and not recommended to use her since there are many better option than her.`,  

image:"images/aqua.png"

},

{id:20,
name:"Darkness",
faction:" Collab Character",
element:"☀️ Light",
class:" ⚔️  warrior",
role:"🛡️ Tank",
tier: "F",
rating:"🟤 F Tier",
best:"None",

tip:`Outdated kit and not recommended to use her since there are many better option than her.`,  

image:"images/darkness.png"

},

{id:21,
name:"Bell & Hestia",
faction:" Collab Character",
element:"🔥 fire",
class:" ⚔️ warrior",
role:"Burst dps",
tier: "F",
rating:"🟤 F Tier",
best:"None",

tip:`Outdated kit and not recommended to use her since there are many better option than her.`,  

image:"images/bell&hestia.png"

},

{id:22,
name:"Ryu",
faction:" Collab Character",
element:"🌿 Leaf ",
class:" ⚔️ warrior",
role:"Burst dps",
tier: "S",
rating:"S Tier",
best:"None",

tip:`Outdated kit and not recommended to use her since there are many better option than her.`,  

image:"images/ryu.png"

},

{id:23,
name:"ais",
faction:" Collab Character",
element:"💧 Water",
class:" ⚔️ warrior",
role:"Basic atk dps",
tier: "F",
rating:"🟤 F Tier",
best:"None",

tip:`Outdated kit and not recommended to use her since there are many better option than her.`,  

image:"images/ais.png"

},

{id:24,  
name:"Demeter",  
faction:" Olympus",  
element:"🌿 Leaf",  
class:" 🎇Mage",  
role:"Burst dps",  
tier: "S",  
rating:"S Tier",  
best:"None",  

tip:`Outdated kit and not recommended to use her since there are many better option than her.`, 

 skills: [
    {
        name: "Erinys Telphousia",
        type: "Active",
        summary: "Deals damage to enemies within range and stuns them.",
        note: "Unaffected by cooldown reduction effects."
    },
    {
        name: "Blessing of Fertile Land",
        type: "Passive",
        summary: "After using her active skill, continuously restores Demeter's health for a duration.",
        note: ""
    },
    {
        name: "Ruler of Nature",
        type: "Passive",
        summary: "Makes Demeter's active skill guaranteed to deal critical damage and greatly increases her attack and accuracy.",
        note: ""
    },
    {
        name: "Goddess of Grain and Harvest",
        type: "Passive",
        summary: "Increases the attack and critical damage of all party members while greatly increasing Demeter's final damage dealt to Water-type enemies.",
        note: "When assigned to the party for Raid or World Boss battles, all party members take reduced damage from Water-type enemies."
    },
    {
        name: "The Cycle of Life and Nature",
        type: "Passive",
        summary: "Greatly increases Demeter's critical damage and additional damage against boss monsters.",
        note: "Demeter takes increased final damage from Fire-type enemies."
    }
],

image:"images/demeter.png"

},
{id:25,
name:"Poseidon",
faction:" Olympus",
element:"💧 Water",
class:" ⚔️ warrior",
role:"Basic atk dps",
tier: "F",
rating:"🟤 F Tier",
best:"None",

tip:`Outdated kit and not recommended to use her since there are many better option than her.`,  

 skills: [
    {
        name: "Wrath of the Ocean",
        type: "Active",
        summary: "Deals massive damage to enemies based on Poseidon's attack and critical damage. The attack is guaranteed to deal critical damage and gains increased penetration.",
        note: ""
    },
    {
        name: "Stormy Waves' Zone",
        type: "Passive",
        summary: "After activating Wrath of the Ocean, creates Stormy Waves' Zone for a duration. While active, greatly increases Poseidon's basic attack speed, final damage dealt, and penetration.",
        note: "Storm attacks deal additional damage with every hit and are guaranteed to deal critical damage."
    },
    {
        name: "Sea God's Spear, Trident",
        type: "Passive",
        summary: "Greatly increases Poseidon's attack and critical damage. Trident attacks reduce the target's critical resistance.",
        note: "The critical resistance reduction can stack multiple times."
    },
    {
        name: "Master of the Sea",
        type: "Passive",
        summary: "Greatly increases Poseidon's health and defense, reduces damage taken, and increases his evasion rate.",
        note: "For every Water-type character assigned to the party, the critical resistance of all allies increases."
    },
    {
        name: "Tyrant of the Great Sea",
        type: "Passive",
        summary: "Poseidon takes increased final damage from Leaf-type enemies, but gains greatly increased accuracy and additional damage against boss monsters. He also deals increased final damage to Water-type enemies, while all allies gain increased final damage against Water-type enemies.",
        note: "When Poseidon enters battle with Swimsuit Cain, both gain increased additional damage against boss monsters."
    }
],

image:"images/poseidon.png"

},
{id:26,
name:"Hestia",
faction:" Olympus",
element:"🔥 Fire",
class:" 🎇 Mage ",
role:"Burst dps , Basic Atk dps",
tier: "B",
rating:"B Tier",
best:"None",

tip:`Outdated kit and not recommended to use her since there are many better option than her`,  
skills: [
    {
        name: "Showtime!",
        type: "Active",
        summary: "Deals damage to enemies in front with a guaranteed critical hit and increased penetration.",
        note: "After using Showtime, Hestia falls into inaction and permanently loses defense while gaining attack. The attack increase and defense reduction can stack."
    },
    {
        name: "Hopping Punch",
        type: "Passive",
        summary: "Before Hestia uses her active skill, she attacks the enemy with a hopping punch.",
        note: "The hopping punch has a chance to inflict Burn. Burn deals continuous fixed damage based on Hestia's attack and reduces the target's recovery amount."
    },
    {
        name: "Poledance Time!",
        type: "Passive",
        summary: "Increases Hestia's attack and additional attack-type active skill damage, but causes her to take increased final damage from Dark-type enemies.",
        note: "When entering battle with Cain, additionally increases the attack and additional attack-type active skill damage of both Cain and Hestia."
    },
    {
        name: "Pink Volcano",
        type: "Passive",
        summary: "Increases Hestia's accuracy and critical damage.",
        note: "For every Mage assigned to the party, Hestia deals additional final damage to Leaf-type enemies."
    },
    {
        name: "Surprise Party!",
        type: "Passive",
        summary: "Greatly increases Hestia's attack, magic resistance, and additional damage against boss monsters."
    }
],
image:"images/hestia.png"

},
{id:27,
name:"Lilith",
faction:" Demon Realm",
element:" ☀️ Light - 🟣 Dark",
class:" 🎇 Mage ",
role:"Cain support, Haste dps",
tier: "F",
rating:"🟤 F Tier",
best: "Against bosses with Weakness: cain passive",

tip:`Her kit is mainly based on buffing cain , so use her on contents with Weakness : Cain passive bosses`,  

skills:[
    {
        name:"Energy Absorption",
        type:"Active",
        summary:"Temporarily increases Lilith's Attack Speed and increases the Attack of Cain and Lilith.",
        note:"The Attack increase scales with Lilith's Skill Level and Transcendence Stage."
    },

    {
        name:"Alluring Nightmare",
        type:"Passive",
        summary:"Reduces the Defense of enemies and the Attack of all enemies.",
        note:"Allows Lilith to deal damage to enemies affected by Weakness: Cain."
    },

    {
        name:"Devil's Party",
        type:"Passive",
        summary:"Increases the Additional Damage against Normal Monsters dealt by Cain and Lilith.",
        note:"Whenever anyone in the party defeats an enemy, the Attack of Cain and Lilith increases. This effect has a maximum stack limit."
    },

    {
        name:"Soul Extortion",
        type:"Passive",
        summary:"Increases Lilith's Penetration.",
        note:"When Lilith is assigned to the party, increases the Crit Rate of Cain and Lilith based on Lilith's Level and Skill Level."
    },

    {
        name:"Crush",
        type:"Passive",
        summary:"Increases Lilith's Attack and Cain's Penetration and Final Attack based on Lilith's Level and Skill Level.",
        note:""
    }
],
 
image:"images/lilith.png"

},
{id:28,
name:"Dark Lord",
faction:" Demon Realm",
element:" ☀️ Light - 🟣 Dark",
class:" 🎇 Mage ",
role:"Dark team support",
tier: "F",
rating:"🟤 F Tier",
best: "None",

tip:`Her kit is mainly supposed to buff dark characters , but she has outdated kit and not recommended to use her since there are many better option than her`,  

 skills: [
    {
        name: "Hellfire",
        type: "Attack-type Active",
        summary: "Increases Dark Lord's critical rate and releases hellfire that deals massive damage to enemies. Deals greatly increased damage against Dark-type enemies and is guaranteed to deal critical damage.",
        note: ""
    },
    {
        name: "Army of Darkness",
        type: "Passive",
        summary: "Increases the attack of all party members and provides a much greater attack increase to allied Dark-type characters.",
        note: ""
    },
    {
        name: "Arcane Power",
        type: "Passive",
        summary: "Greatly increases Dark Lord's attack.",
        note: ""
    },
    {
        name: "Power of Lost Light and Corruption",
        type: "Passive",
        summary: "Increases Dark Lord's penetration and greatly increases her critical damage.",
        note: ""
    },
    {
        name: "Charisma",
        type: "Passive",
        summary: "When assigned to the party, greatly increases the critical damage of all party members.",
        note: ""
    }
],
image:"images/darklord.png"

},

{id:29,
name:"Dark",
faction:" Ancient Dragon",
element:"🟣 Dark",
class:" 🎇 Mage ",
role:"Support",
tier: "F",
rating:"🟤 F Tier",
best: "None",

tip:`Outdated kit and not recommended to use her since there are many better option than her`,  

 skills:[
    {
        name:"Dragon Breath",
        type:"Active",
        summary:"Transforms Dark into her true form, the Black Dragon, for a set duration. Her Dragon Breath deals massive damage to enemies based on her Attack.",
        note:"Whenever anyone in the party defeats an enemy, the duration of this skill increases, up to a maximum stack limit. Dragon Breath also inflicts Burn, which deals fixed damage over time based on Dark's Attack and reduces the target's Recovery Amount."
    },

    {
        name:"Arcane Power",
        type:"Passive",
        summary:"Increases Dark's Attack.",
        note:""
    },

    {
        name:"Pressure",
        type:"Passive",
        summary:"When Dark is assigned to the party, increases the Penetration of all party members based on her Skill Level and Transcendence Stage.",
        note:""
    },

    {
        name:"Rage",
        type:"Passive",
        summary:"Increases Dark's Additional Damage against Normal Monsters based on her Skill Level and Transcendence Stage.",
        note:""
    },

    {
        name:"Eye of Dragon",
        type:"Passive",
        summary:"When Dark is assigned to the party, increases the Crit Damage of all party members based on her Skill Level and Transcendence Stage.",
        note:"Even when Dark is not assigned to the party, increases Gold Gain based on her Transcendence Stage."
    }
],
 
image:"images/dark.png"

},
{id:30,
name:"Odin",
faction:" Olympus - Eastern Empire",
element:"☀️ Light - 🟣 Dark",
class:" 🎇 Mage ",
role:"Support",
tier: "D",
rating:"🟢 D Tier",
best: "None",

tip:`She increases final atk by a little, also some base atk% for light element allies, can still use her in Challenge Raid if you're out of final attack buffer`, 

 skills:[
    {
        name:"Thunder Blast",
        type:"Active",
        summary:"Summons thunderbolts multiple times, dealing damage to enemies and stunning them. The thunderbolt attacks are guaranteed to hit and deal Critical Damage.",
        note:"Afterward, increases the Attack of all allies for a set duration. Against Light or Dark-type enemies, each thunderbolt deals additional damage."
    },

    {
        name:"Authority",
        type:"Passive",
        summary:"Increases Odin's Missile Penetration and Attack Speed.",
        note:"When attacking, Odin has a chance to cast Lightning, dealing additional damage to enemies based on his Attack."
    },

    {
        name:"Arcane Power",
        type:"Passive",
        summary:"Increases Odin's Attack.",
        note:""
    },

    {
        name:"Draupnir",
        type:"Passive",
        summary:"When Odin is assigned to the party, increases the Attack of all party members.",
        note:"Additionally increases the Attack of all Light-type characters assigned to the party based on Odin's Skill Level and Transcendence Stage."
    },

    {
        name:"Godbreaker",
        type:"Passive",
        summary:"Increases Odin's Additional Damage against Bosses.",
        note:""
    }
],

image:"images/odin.png"

},
{id:31,
name:"Hades",
faction:" Olympus",
element:"🟣 Dark - 🔥 Fire",
class:" 🎇 Mage ",
role:"Dark-Fire team Support, dot dps",
tier: "D",
rating:"🟢 D Tier",
best: "PvP",

tip:`Her kit mainly buffs dark and fire element team and has some burn type dot dmg too , sadly there's much better option then her .

She mainly shines in PvP`,skills: [
    {
        name: "World of the Dead",
        type: "Active",
        summary: "Deals massive damage to an enemy and creates a Purgatory Zone that continuously damages all enemies based on Hades' attack and the number of Dark or Fire-type characters in the party. Deals additional damage to stunned enemies.",
        note: "Unaffected by cooldown reduction effects. When enough Dark or Fire-type characters are assigned to the party, all of Hades' attacks are guaranteed to deal critical damage and his attack speed permanently increases."
    },
    {
        name: "Goddess of Death and the Netherworld",
        type: "Passive",
        summary: "Releases the powers of the Underworld whenever a Dark or Fire-type character is assigned to the party. Each released power increases Hades' overall combat capabilities and activates additional effects from his other passive skills.",
        note: "The powers can be released multiple times. When enough Dark or Fire-type characters are assigned to the party, the Underworld: Styx effect applies its shield to the entire party and continuously restores the health of all allies."
    },
    {
        name: "Two-Pronged Spear",
        type: "Passive",
        summary: "Increases Hades' attack, critical damage, number of attacks, and final damage dealt to Dark and Fire-type enemies.",
        note: "Afterlife: Bident increases Hades' additional damage against normal monsters and strengthens his damage amplification effect when Dark or Fire-type characters are assigned to the party."
    },
    {
        name: "Helmet of Invisibility",
        type: "Passive",
        summary: "Reduces damage taken by Hades and increases his health and defense.",
        note: "Netherworld: Kynee increases Hades' magic resistance and accuracy, grants damage protection whenever an active skill is used, and provides a Blessing of the Underworld Shield. It also reduces final damage taken from Dark and Fire-type enemies. In PvP, it protects Cain and allied Mages from damage and increases Hades' evasion."
    },
    {
        name: "Horn of Plenty and Prestige",
        type: "Passive",
        summary: "For every Dark or Fire-type character assigned to the party, increases the critical resistance of all allies.",
        note: "When enough Dark or Fire-type characters are assigned to the party, Cain takes reduced final damage. Hades also increases Gold gain based on his transcendence stage even when he is not assigned to the party. Wealth: Cornucopia greatly increases the final damage dealt by all allies to Dark and Fire-type enemies when enough Dark or Fire-type characters are assigned."
    }
],

image:"images/hades.png"

},
{id:32,
name:"Zeus",
faction:" Olympus",
element:"☀️ Light",
class:" 🎇 Mage ",
role:"Basic attack dps",
tier: "D",
rating:"🟢 D Tier",
best: "none",

tip:`Outdated kit and not recommended to use him since there are many better option than him`,  
skills: [
    {
        name: "Glare of Judgment, Astrafe",
        type: "Attack-type Active",
        summary: "Deals massive damage to an enemy and inflicts Electric Shock for a duration.",
        note: "Electric Shock deals continuous damage and increases the final damage taken by the target while it lasts."
    },
    {
        name: "Lightning Spear, Ceraunus",
        type: "Passive",
        summary: "While Zeus deals reduced final damage to Water-type enemies, his attack and critical damage are greatly increased. For every Mage assigned to the party, Zeus gains critical rate and all allies deal increased final damage to Light-type enemies.",
        note: "Lightning Spear reduces the target's critical resistance whenever they are hit, and the effect can stack multiple times."
    },
    {
        name: "God's Protection, Aegis",
        type: "Passive",
        summary: "While Zeus takes increased final damage from Water-type enemies, his final damage dealt to Light-type enemies is greatly increased and his final damage taken from Light-type enemies is reduced.",
        note: "Using the active skill grants Zeus a shield. The shield becomes stronger for every Mage assigned to the party."
    },
    {
        name: "Fragrance of Immortality, Ambrosia",
        type: "Passive",
        summary: "Reduces damage taken by Zeus and greatly increases his health and additional damage against boss monsters.",
        note: "For every Mage assigned to the party, the critical resistance of all allies increases."
    },
    {
        name: "Heaven's Authority, Immortal God of Thunder",
        type: "Passive",
        summary: "When entering battle, greatly increases Zeus' attack, defense, critical rate, and additional damage against normal monsters. Zeus permanently gains the Immortal God of Thunder status.",
        note: "Immortal God of Thunder increases Zeus' attack speed, causes his attacks to deal additional damage, and guarantees that all attacks hit."
    }
],
image:"images/zeus.png"

},
{id:33,
name:"Kalisia",
faction:" Ancient Dragon",
element:"🔥 Fire",
class:" 🎇 Mage ",
role:"support",
tier: "D",
rating:"🟢 D Tier",
best: "Penetration buff , Stunlock team in challenge Raid",

tip:`She buff penetration of whole party by alot which might be advantage for characters like Eos or Danah who scales with penetration! `,  

 skills:[
    {
        name:"Meteor Strike",
        type:"Active",
        summary:"Summons a meteor that deals powerful damage to an enemy, stuns the target, and inflicts Burn.",
        note:"Against Leaf-type enemies, deals greatly increased damage and the attack is guaranteed to deal Critical Damage. Burn deals fixed damage over time based on Kalisia's Attack and reduces the target's Recovery Amount."
    },

    {
        name:"Mana Explosion",
        type:"Passive",
        summary:"Increases Kalisia's Crit Damage.",
        note:""
    },

    {
        name:"Volcanic Eruption",
        type:"Passive",
        summary:"Increases Kalisia's Attack.",
        note:""
    },

    {
        name:"Oh-My-God",
        type:"Passive",
        summary:"When Kalisia is assigned to the party, increases the Attack, Crit Rate, and Penetration of all party members based on her Skill Level and Transcendence Stage.",
        note:""
    },

    {
        name:"Dragon Heart",
        type:"Passive",
        summary:"Increases Kalisia's Accuracy, Health, and Crit Rate.",
        note:""
    }
],
 
image:"images/kalisia.png"

},

{id:34,
name:"Lucifer",
faction:" Demon Realm",
element:"🟣 Dark - 🔥 Fire",
class:" 🎇 Mage ",
role:"Burst dps",
tier: "D",
rating:"🟢 D Tier",
best: "Against dark/fire element boss",

tip:`Her kit is good for Nuking dark/fire element boss but there's better options than her.`,  

 skills:[
    {
        name:"Dark Explosion",
        type:"Active",
        summary:"Deals powerful damage to an enemy based on Lucifer's Attack.",
        note:"Against Fire or Dark-type enemies, deals greatly increased damage, and Dark Explosion is guaranteed to hit and deal Critical Damage."
    },

    {
        name:"Godbreaker",
        type:"Passive",
        summary:"Increases Lucifer's Additional Damage against Bosses.",
        note:""
    },

    {
        name:"Power of Lost Light and Corruption",
        type:"Passive",
        summary:"Increases Lucifer's Penetration and Crit Damage.",
        note:""
    },

    {
        name:"Fallen Angel's Blessing",
        type:"Passive",
        summary:"When Lucifer is assigned to the party, increases the Crit Rate of all allies based on Lucifer's Level and Skill Level.",
        note:""
    },

    {
        name:"Fallen Angel's Power",
        type:"Passive",
        summary:"Increases Lucifer's Attack, Crit Rate, and Final Damage dealt to Fire and Dark-type enemies.",
        note:"When assigned to the party in Demon Tower or Abyss, increases Lucifer's Attack and Additional Damage against Boss Monsters."
    }
],
 
image:"images/lucifer.png"

},

{id:35,
name:"Mia",
faction:" Elgard",
element: "🌿 Leaf -🔥 Fire - 💧 Water",
class:" ⚔️ Warrior ",
role:"Sustain",
tier: "D",
rating:"🟢 D Tier",
best: "Airi World Boss/challenge Raid",

tip:`Her damage defense helps fully absorb the ultimate of Airi World boss/challenge raid, can use her for damage defense if you can't kill the boss in time.`,  

 skills: [
    {
        name: "Mountain Fortress",
        type: "Active",
        summary: "Blocks damage dealt to all allies for a duration. Afterward, continuously restores the health of all allies based on Mia's attack.",
        note: "The skill's cooldown is not reduced when an ally uses an active skill and is unaffected by buff duration and cooldown reduction effects. When enough Warriors are assigned to the party and the boss is Water-type, the health recovery effect is greatly increased."
    },
    {
        name: "Nature Protection",
        type: "Passive",
        summary: "Increases Mia's attack speed and removes the initial cooldown of her active skill.",
        note: "For each ally assigned to the party, the defense of all allies increases. When enough Warriors are assigned to the party, Mia takes fewer missile penetrations."
    },
    {
        name: "Ancient Shield",
        type: "Passive",
        summary: "Mia's attacks deal additional damage based on her defense and are guaranteed to deal critical damage.",
        note: ""
    },
    {
        name: "Fairy Soul",
        type: "Passive",
        summary: "Reduces Mia's final damage taken and reduces the damage received by all allies. For every ally assigned to the party, the health and defense of all allies increase.",
        note: "Mia's evasion is reduced."
    },
    {
        name: "Guardian of the Forest",
        type: "Passive",
        summary: "Increases final damage dealt to Leaf and Water-type enemies while reducing final damage taken from them.",
        note: "In PvP, grants Nature Protection, which blocks damage dealt to all allies."
    }
],

image:"images/mia.png"

},

{id:36,
name:"Mary",
faction:" Elgrad",
element: "🌿 Leaf -💧 Water",
class:" 🏹 Archer",
role:"Basic attack dps",
tier: "D",
rating:"🟢 D Tier",
best: "Killing water element enemies , PvP",

tip:`Her kit is good for killing water enemies, but there's better options than her.

Also ! She's a decent PvP unit in early game too!`,

 skills:[
    {
        name:"Sniper Rifle Shooting",
        type:"Active",
        summary:"Temporarily increases Mary's Attack Speed and Attack.",
        note:"If the boss is Water-type, the Active Skill's Attack increase is enhanced, and Mary's Crit Rate and Crit Damage are further increased based on her Level and Skill Level."
    },

    {
        name:"Bush Camouflage",
        type:"Passive",
        summary:"Blocks damage dealt to Mary a set number of times and increases her Crit Rate and Crit Resist.",
        note:"Increases Mary's Attack for every Archer assigned to the party."
    },

    {
        name:"Fine Sight Shooting",
        type:"Passive",
        summary:"Increases Mary's Missile Penetration and Additional Damage against Normal Monsters.",
        note:"When attacking, Mary has a chance to cast Fine Sight Shooting on the target. Fine Sight Shooting is guaranteed to hit and deals additional damage based on Mary's Attack."
    },

    {
        name:"Meadow Sharpshooter",
        type:"Passive",
        summary:"Increases Mary's Final Damage dealt to Water-type enemies and reduces the Final Damage she takes from them.",
        note:"Whenever anyone in the party defeats an enemy, Mary's Attack increases. This effect can stack up to a maximum limit."
    },

    {
        name:"Zero Control",
        type:"Passive",
        summary:"Increases Mary's Crit Rate and Penetration.",
        note:""
    }
],
 
image:"images/mary.png"

},
{id:37,
name:"Ymir",
faction:" Titan",
element: "☀️ Light - 🟣 Dark",
class:" 🎇 Mage",
role:"Basic attack dps, Burst dps, support",
tier: "B",
rating:"🟣 B Tier",
best: "full mage/dark team, against dark bosses",

tip:`Her kit is good for buffing teams dmg against dark element, also has a okay enough dmg dealing performance. Her shield is thick too!`,  
skills: [
    {
        name: "Dark Sphere: The End",
        type: "Active",
        summary: "Deals massive damage to all enemies, with greatly increased active skill damage against stunned enemies.",
        note: "When all Dark Spheres are activated, all allies deal increased final damage to Dark-type enemies."
    },
    {
        name: "Dark Sphere: Creation",
        type: "Passive",
        summary: "Every time Ymir uses an active skill, the Dark Sphere abilities are released. Each unleashed Dark Sphere increases the number of Ymir's attacks.",
        note: "Dark Spheres can be released multiple times. When Ymir is assigned to the party in Adventure, or when enough Dark-type characters or Mages are assigned to the party, all Dark Spheres are released. Creation grants all party members a dark shield whenever the active skill is used."
    },
    {
        name: "Dark Sphere: Chaos",
        type: "Passive",
        summary: "Increases Ymir's attack and accuracy.",
        note: "Chaos additionally increases Ymir's attack and accuracy."
    },
    {
        name: "Dark Sphere: Succession",
        type: "Passive",
        summary: "When Cain and Ymir enter battle together, both deal increased final damage to Dark-type enemies.",
        note: "When Ymir is assigned to the party for Raid or World Boss battles, all party members take reduced damage from Dark-type enemies. Succession further increases Cain and Ymir's final damage dealt to Dark-type enemies."
    },
    {
        name: "Dark Sphere: Punishment",
        type: "Passive",
        summary: "Greatly increases Ymir's critical damage and additional damage against boss monsters, and changes her active skill to guarantee critical damage.",
        note: "Punishment further increases Ymir's critical damage and additional damage against boss monsters. Ymir takes increased final damage from Light-type enemies."
    }
],
image:"images/ymir.png"

},
{id:38,
name:"Belphegor",
faction:" Demon Realm",
element: "☀️ Light - 🟣 Dark",
class:" ⚔️ Warrior",
role:"Haste DPS",
tier: "B",
rating:"🟣 B Tier",
best: "Slaying dark/Light enemies",

tip:`Her kit is good for killing light/dark element enemies because of her high attack speed with high offensive multipliers to light/dark enemies!

Well still,there are better options than her `,

 skills: [
    {
        name: "I'll Tear You Apart!",
        type: "Active",
        summary: "Greatly increases Belphegor's attack speed and attack for a duration. Against Light or Dark-type bosses, also greatly increases her critical rate.",
        note: ""
    },
    {
        name: "Madness",
        type: "Passive",
        summary: "Greatly increases Belphegor's basic attack speed and attack when Haste is deactivated.",
        note: ""
    },
    {
        name: "Fatal Tail",
        type: "Passive",
        summary: "Greatly increases Belphegor's critical rate and critical damage. Her attacks deal additional damage, while her final damage dealt to Light or Dark-type enemies is greatly increased.",
        note: ""
    },
    {
        name: "Sadist",
        type: "Passive",
        summary: "Greatly increases Belphegor's attack and additional damage against boss monsters.",
        note: "Whenever any party member kills an enemy, the attack of all allies increases. This effect can stack multiple times."
    },
    {
        name: "Pleasure of Massacre",
        type: "Passive",
        summary: "Greatly increases Belphegor's additional damage against normal monsters. Whenever any party member kills an enemy, Belphegor's attack increases.",
        note: "The attack increase can stack multiple times. When all party members reach the required number of enemy kills, the critical rate and penetration of the entire party increase."
    }
],
   
image:"images/belphegor.png"

},

{id:39,
name:"Alice",
faction:" Elgard",
element: "💧Water - ☀️ Light",
class:" ⚔️ Warrior",
role:"Basic Attack DPS ",
tier: "C",
rating:"🟠 C Tier",
best: "None",

tip:`Her kit depends on the position you're using her at , she can be sustain-dps-nuke depending on her team position . Although there's better options than her.`,  
 skills: [
    {
        name: "Ainan's Revival, Radiant Light Strike",
        type: "Active",
        summary: "Deals damage to enemies in a straight line and stuns them."
    },
    {
        name: "Holy Sun Sword",
        type: "Passive",
        summary: "For every Warrior assigned to the party, increases Alice's crit rate and crit damage.",
        note: "Reduces Alice's attack speed during normal attacks, but causes each hit to deal additional damage based on her additional damage against boss monsters. The additional damage multiplier has a maximum limit."
    },
    {
        name: "Oath of Radiant Victory",
        type: "Passive",
        summary: "For every Warrior assigned to the party, increases Alice's attack and crit resistance.",
        note: "Each hit increases Alice's attack-type active skill damage and additional damage against boss monsters, and the effect can stack. In Raid and World Boss battles, reduces damage taken by all party members from Light-type enemies."
    },
    {
        name: "Kingdom's Guardian Knight",
        type: "Passive",
        summary: "Grants Alice different effects depending on her formation position after using her active skill.",
        note: "In the 2nd Row, increases Alice's health and defense based on Warrior allies and allows her to take all damage for the party while in the Holy Sun state. In the 3rd Row, increases Alice's additional damage against boss monsters and damage amplification while increasing her attack speed at the cost of continuously consuming health. In the 4th Row, greatly increases Alice's attack-type active skill damage, reduces her cooldown, and guarantees critical hits. Cain's Ultimate Strike can also reset Alice's active skill cooldown. In the 5th Row, reduces damage taken by all allies and grants them Holy Sun's Blessing, a shield based on Alice's defense."
    },
    {
        name: "Noble Oath",
        type: "Passive",
        summary: "For every Warrior assigned to the party, increases Alice's health and defense.",
        note: "When Alice takes fatal damage, restores her health and grants Noble Oath, which provides a shield. Noble Oath can also be obtained by using her active skill and can be accumulated."
    }
],

image:"images/alice.png"

},
{id:40,
name:"Ariel",
faction:" Ancient Dragon",
element: "💧Water",
class:" ⚔️ Warrior",
role:"Basic Attack DPS",
tier: "C",
rating:"🟠 C Tier",
best: "Against water enemies",

tip:`Her kit is good for fighting against water can pair her with Gilt for increasing her performance!`, 
 skills:[
    {
        name:"Wrath of the Water Dragon, Leviathan",
        type:"Active",
        summary:"Deals massive damage to enemies within range and activates the Rainy Zone for a set duration.",
        note:"Rainy Zone causes continuous rain damage to all enemies based on Ariel's Attack and Accuracy. Whenever an Active Skill is used inside the Rainy Zone, the damage cycle becomes shorter, up to a maximum stack limit."
    },

    {
        name:"Water Dragon's Double-Edged Axe",
        type:"Passive",
        summary:"Reduces Ariel's Attack Speed but decreases the Attack of all enemies.",
        note:"Increases Ariel's additional damage against Boss Monsters and Crit Damage, and each hit deals additional damage based on Ariel's Attack."
    },

    {
        name:"Ocean's Blessing",
        type:"Passive",
        summary:"Reduces damage taken by Ariel and increases her Health and Defense.",
        note:"Whenever Ariel uses her Active Skill, grants all allies a shield based on Ariel's Attack for a set duration. The shield effect increases for each Warrior or Water-type character assigned to the party, with an even greater increase from Water-type Warriors."
    },

    {
        name:"Origin of All Things, Okeanos",
        type:"Passive",
        summary:"Increases Ariel's damage taken from Leaf-type enemies but increases her Defense for every Water-type character assigned to the party.",
        note:"Reduces the Final Damage taken by all allies from Water-type enemies. If there are 4 or more Water-type characters in the party, the Defense increase effect applies to the entire team."
    },

    {
        name:"Queen of the Sea, Amphitrite",
        type:"Passive",
        summary:"Reduces Ariel's Evasion but increases her Penetration and Crit Resist.",
        note:"Increases the Final Damage dealt to Water-type enemies and guarantees Critical Damage on all attacks."
    }
],

image:"images/ariel.png"

},

{id:41,
name:"Eros",
faction:" Olympus",
element: "💧Water - ☀️ Light",
class:" 🏹 Archer",
role:"Support",
tier: "C",
rating:"🟠 C Tier",
best: "Full archer team",

tip:`Her kit is good for buffing full archer team , although there's better archer support than her.`,  
skills: [
    {
        name: "Cupid's Mischief",
        type: "Active",
        summary: "Deals damage to an enemy and continuously restores the health of all allies based on Eros' attack. Against Dark-type enemies, deals greatly increased damage and guarantees a critical hit.",
        note: "Unaffected by cooldown reduction effects. When enough Archers are assigned to the party, Eros' active skill is guaranteed to hit, increases her penetration, and greatly improves the health recovery effect."
    },
    {
        name: "Golden Love Arrow",
        type: "Passive",
        summary: "Increases Eros' missile penetrations and critical rate. For every Archer assigned to the party, increases the critical rate and critical resistance of all allies.",
        note: "Desire Love reduces the final damage taken by Archers and Cain. When enough Archers are assigned to the party, Cupid's Mischief stuns the target on hit and ignores stun immunity."
    },
    {
        name: "Lead Arrow of Hatred",
        type: "Passive",
        summary: "Increases Eros' critical damage and additional damage against normal monsters. For every Archer assigned to the party, increases the critical damage and additional damage against normal monsters of all allies.",
        note: "When enough Archers are assigned to the party, the increase effect is greatly amplified. Hate. Disgust also increases the final damage dealt by Archers and Cain."
    },
    {
        name: "Soul of Love and Immortality",
        type: "Passive",
        summary: "Increases Eros' health and defense. For every Archer assigned to the party, increases the health and defense of all allies.",
        note: "When enough Archers are assigned to the party, the increase effect is greatly amplified. When assigned to the party for Raid or World Boss battles, all party members take reduced damage from Light and Dark-type enemies."
    },
    {
        name: "Goddess of Love and Desire",
        type: "Passive",
        summary: "Increases Eros' additional attack-type active skill damage and additional damage against boss monsters. For every Archer assigned to the party, increases these stats for all allies.",
        note: "When enough Archers are assigned to the party, the increase effect is greatly amplified."
    }
],
image:"images/eros.png"

},
{id:42,
name:"Vivian",
faction:" Olympus",
element: "💧Water",
class:" ⚔️ Warrior",
role:"Support",
tier: "C",
rating:"🟠 C Tier",
best: "Water team sustaining",

tip:`Her kit is good for buffing sustainability of water team although not recommended to use her unless you don't have any sustain units.`, 
 skills:[
    {
        name:"Blessing of the Lake, Lord Camelot",
        type:"Active",
        summary:"Increases the Defense of all allies for a set duration and grants them Blessing of the Lake based on Vivian's Defense.",
        note:"The Blessing of the Lake shield multiplier increases for every Water-type character assigned to the party."
    },

    {
        name:"Lake Goddess",
        type:"Passive",
        summary:"Increases Vivian's Defense and reduces the number of Missile Penetrations she receives.",
        note:"If the boss is Water or Fire-type, the number of Missile Penetrations Vivian receives is reduced further."
    },

    {
        name:"Mirage's Blessing",
        type:"Passive",
        summary:"Increases Vivian's Health and Crit Resistance based on her Skill Level and Transcendence Stage, and reduces her Damage Taken.",
        note:"For every Water-type character assigned to the party, reduces the Final Damage taken by all allies."
    },

    {
        name:"Lancelot's Guardian Fairy",
        type:"Passive",
        summary:"Increases the Attack and Defense of all party members based on Vivian's Skill Level and Transcendence Stage.",
        note:"Each hit deals additional damage based on Vivian's Defense."
    },

    {
        name:"Guardian of the Lake, Avalon",
        type:"Passive",
        summary:"If the boss is Water, Fire, or Light-type, greatly increases the Defense increase effect of Blessing of the Lake, Lord Camelot.",
        note:"When assigned to the party in Raid or World Boss, reduces the damage taken by all party members from Water and Fire-type enemies based on Vivian's Skill Level and Transcendence Stage."
    }
],

image:"images/vivian.png"

},

{id:43,
name:"Lugrant",
faction:" Elgard",
element: "💧Water - 🌿 Leaf",
class:" 🎇 Mage",
role:"Support",
tier: "C",
rating:"🟠 C Tier",
best: "Full mage team",

tip:`Her kit is good for buffing full mage team.Used to be the best mage team buffer in the past`,  
skills: [
    {
        name: "Abundance's Wrath, Telphousia",
        type: "Attack-type Active",
        summary: "Deals massive damage to enemies and stuns them. Against Water-type bosses or enemies with stun immunity, the skill deals greatly increased damage instead.",
        note: "Unaffected by cooldown reduction effects. Continuously restores the health of all allies. When enough Mages are assigned to the party, the skill is guaranteed to deal critical damage and the health recovery effect is greatly increased."
    },
    {
        name: "Imperial Authority",
        type: "Passive",
        summary: "Increases Lugrant's accuracy and additional damage against normal monsters. For every Mage assigned to the party, increases the accuracy and additional damage against normal monsters of all allies.",
        note: "The party-wide effect can stack multiple times. When enough Mages are assigned to the party, the increase effect is greatly amplified."
    },
    {
        name: "Pride of Elgrad",
        type: "Passive",
        summary: "Increases Lugrant's health and defense. For every Mage assigned to the party, increases the health and defense of all allies.",
        note: "The party-wide effect can stack multiple times. When enough Mages are assigned to the party, the increase effect is greatly amplified."
    },
    {
        name: "Nature's Melody",
        type: "Passive",
        summary: "Increases the attack-type active skill damage of all allies, reduces damage taken by allied Mages, and increases their final damage dealt.",
        note: "When Lugrant is assigned to the party for Raid or World Boss battles, all party members take reduced damage from Water-type enemies."
    },
    {
        name: "Royal Power",
        type: "Passive",
        summary: "Increases Lugrant's critical damage and additional damage against boss monsters. For every Mage assigned to the party, increases the critical damage and additional damage against boss monsters of all allies.",
        note: "The party-wide effect can stack multiple times. When enough Mages are assigned to the party, the increase effect is greatly amplified."
    }
],
image:"images/lugrant.png"

},
{id:44,
name:"Haru",
faction:" Eastern Empire",
element: " ☀️ Light - 🌿 Leaf",
class:" ⚔️ Warrior",
role:"PvP DPS",
tier: "C",
rating:"🟠 C Tier",
best: "PvP , Damage defense shield destroying",

tip:`Her kit is decent for pvp and also perfect for destroying Damage defense shield of enemies with her fast Dot inflicting.`,  
skills: [
    {
        name: "Cherry Blossoms Fluttering in Red",
        type: "Active",
        summary: "Summons a fox spirit to deal damage to enemies in front, then transforms the blade of Haru's dagger into cherry blossom petals that continuously damage all enemies.",
        note: "The cherry blossom petal effect lasts for a duration and deals repeated damage based on Haru's attack and additional damage against normal monsters. The skill is unaffected by cooldown reduction effects, and its additional damage has a maximum multiplier."
    },
    {
        name: "Three Swords Tainted With Evil",
        type: "Passive",
        summary: "Increases Haru's crit rate and crit damage, and increases her number of attacks based on cooldown reduction.",
        note: "Her first hit gains additional damage based on crit rate, the second based on accuracy, and the third based on crit damage. The additional damage multiplier has a maximum limit."
    },
    {
        name: "Pure and Noble Soul",
        type: "Passive",
        summary: "Increases Haru's health and defense and grants her damage defenses and a Cherry Blossom Shield when using her active skill.",
        note: "For every Warrior assigned to the party, Haru gains additional damage defense and the Cherry Blossom Shield becomes stronger. While the shield remains, Haru takes reduced final damage. When entering PvP, grants all allies a Cherry Blossom Shield."
    },
    {
        name: "Contract With the Fox Spirit",
        type: "Passive",
        summary: "Reduces damage taken by Haru and grants different effects to Haru and the Fox Spirit based on the attributes of party members.",
        note: "Fire applies Hemorrhage to enemies hit by active skills. Water stuns enemies hit by active skills, with the stun ignoring immunity under certain Warrior conditions. Leaf gives attacks a chance to restore the health of all allies and reduces damage taken from Leaf-type enemies in Raid and World Boss. Light increases Haru's attack speed and damage amplification. Dark applies Haru's damage defense and Cherry Blossom Shield effects to all allies. The Leaf healing effect is disabled in PvP."
    },
    {
        name: "Kunoichi's Ninjutsu",
        type: "Passive",
        summary: "Increases Haru's evasion and crit resistance and grants additional effects based on Cain's skills.",
        note: "Ultimate Strike resets Haru's active skill cooldown. Self Heal allows Cain or Haru to recover from fatal damage and creates a clone that grants a shield. Lightning increases Haru's final damage against enemies and can stack. Slash permanently increases Haru's attack and can stack."
    }
],
image:"images/haru.png"

},

{id:45,
name:"Theseus",
faction:" Elgard",
element: " 🟣 Dark",
class:" ⚔️ Warrior",
role:"Support",
tier: "C",
rating:"🟠 C Tier",
best: "Full warrior team",

tip:`His kit is good for buffing full warrior team , although there are better teams than full warrior team.`,  
skills: [
    {
        name: "The Reaper's Roar",
        type: "Active",
        summary: "Deals massive damage to an enemy. Deals greatly increased damage against enemies affected by Fire Immunity, Fire Defense, Dark Phobia, or Dark Attribute Panic Trigger.",
        note: "Guaranteed to hit and deal critical damage."
    },
    {
        name: "The Darkness of the Beginning",
        type: "Passive",
        summary: "Increases Theseus' attack and greatly increases his final damage against enemies affected by Fire Immunity, Fire Defense, Dark Phobia, or Dark Attribute Panic Trigger.",
        note: "When assigned to the party for Raid or World Boss battles, all party members take reduced damage from Dark-type enemies."
    },
    {
        name: "The Command",
        type: "Passive",
        summary: "Greatly increases the attack of all Warriors, including Theseus.",
        note: "When enough Warriors are assigned to the party, allied Warriors take reduced damage."
    },
    {
        name: "The Blade of Conspiracy",
        type: "Passive",
        summary: "Greatly increases Theseus' additional damage against boss monsters. His penetration and critical damage increase for every Warrior assigned to the party.",
        note: "The effect can stack multiple times. With a full Warrior party, the penetration and critical damage increase is applied to the entire party."
    },
    {
        name: "Defined Muscles",
        type: "Passive",
        summary: "Reduces damage taken by Theseus and greatly increases his health and defense. Also reduces final damage taken from Dark and Fire-type enemies.",
        note: ""
    }
],
image:"images/theseus.png"

},
{id:46,
name:"Yuria",
faction:" Demon empire",
element: "🔥 Fire",
class:" ⚔️ Warrior",
role:"Support",
tier: "C",
rating:"🟠 C Tier",
best: "Leaf element territory",

tip:`Her kit is good for buffing teams dmg against leaf element enemies, although her kit is restricted to build around demon empire faction.`,  
skills: [
    {
        name: "Blooming of the Blood-Red Rose",
        type: "Active",
        summary: "Deals damage to enemies in front.",
        note: "Against enemies affected by Leaf Immunity, Leaf Defense, Fire Phobia, or Fire Attribute Panic Trigger, deals greatly increased damage and is guaranteed to hit and critically strike."
    },
    {
        name: "Assault Captain",
        type: "Passive",
        summary: "Greatly increases the health of Warriors in the party.",
        note: "If all party members are Warriors, greatly increases Yuria's attack."
    },
    {
        name: "Demon Commander",
        type: "Passive",
        summary: "Greatly increases the defense of Demonic Realm party members.",
        note: "If the party has enough Demonic Realm Warriors, increases the attack and crit damage of all party members."
    },
    {
        name: "Hellfire",
        type: "Passive",
        summary: "Greatly increases the final damage dealt by Demonic Realm Fire-type party members against Leaf and Fire-type enemies.",
        note: "If the party has enough Demonic Realm Fire-type characters, greatly increases the penetration and attack-type active skill damage of all party members."
    },
    {
        name: "Superior Vampire",
        type: "Passive",
        summary: "After casting her active skill, continuously restores Yuria's health based on her attack."
    }
],
image:"images/yuria.png"

},

{id:47,
name:"Aina",
faction:" Elgard",
element: " 🔥 Fire -💧Water - 🟣 Dark",
class:" 🎇 Mage",
role:"Support",
tier: "C",
rating:"🟠 C Tier",
best: "buffing penetration",

tip:`Her kit is good for buffing penetration as well as buffing final dmg against fire/leaf element enemies and buffing some final attack for full team, pretty solid option to pair with Eos.`,  

 skills:[
    {
        name:"Meteor Strike",
        type:"Active",
        summary:"Summons a meteor that deals powerful damage to an enemy, stuns the target, and increases the Attack of all allies for a set duration.",
        note:"Against Fire-type enemies, deals greatly increased damage and inflicts Burn. Burn deals fixed damage over time based on Aina's Attack and reduces the target's Recovery Amount."
    },

    {
        name:"Secret Witch",
        type:"Passive",
        summary:"Increases Aina's Attack, Penetration, Accuracy, Crit Rate, and Magic Resistance based on her Level and Skill Level.",
        note:""
    },

    {
        name:"Pressure",
        type:"Passive",
        summary:"When Aina is assigned to the party, increases the Penetration of all party members based on her Skill Level and Transcendence Stage.",
        note:""
    },

    {
        name:"Mana Explosion",
        type:"Passive",
        summary:"Increases Aina's Crit Damage.",
        note:""
    },

    {
        name:"Barrier of Fire",
        type:"Passive",
        summary:"When Aina is assigned to a Raid or World Boss party, reduces the damage taken by all party members from Fire-type enemies based on her Skill Level and Transcendence Stage.",
        note:""
    }
],
 
image:"images/aina.png"

},
{id:48,
    name:"Aphrodite",
    faction:" Olympus",
    element: "🌍 all",
    class:" 💕 Healer",
    role:"Support",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Buffing offensive stats",

    tip:`Her kit is good for buffing offensive stats of any team depending on her team position and her element (Cain's element = Aphrodite's element).`,
skills: [
    {
        name: "Power of Creation and Origin",
        type: "Active",
        summary: "Changes the melody each time the active skill is used, cycling through three melodies in sequence.",
        note: "The first melody grants all allies a shield. The second permanently increases the attack of all allies and can stack, with an enhanced effect if Aphrodite is Light-type. The third continuously restores the health of all allies. The melody cycle repeats after the third melody and is unaffected by cooldown reduction effects."
    },
    {
        name: "Goddess of Love and Beauty",
        type: "Passive",
        summary: "Aphrodite changes to the same attribute as Cain.",
        note: "In Raid and World Boss battles, reduces damage taken by all party members from Light-type enemies. In the 2nd Row, increases the health, defense, and crit resistance of all allies. The formation effect is enhanced if Aphrodite is Water-type."
    },
    {
        name: "Hymn of Passion and Love",
        type: "Passive",
        summary: "Increases the attack and additional attack-type active skill damage of all allies.",
        note: "In the 3rd Row, additionally increases the attack, crit rate, and crit damage of all allies. The formation effect is enhanced if Aphrodite is Fire-type."
    },
    {
        name: "Ecstasy of Desire and Pleasure",
        type: "Passive",
        summary: "Increases the final damage dealt by all allies and their damage amplification.",
        note: "In the 4th Row, additionally increases the penetration and additional damage against boss monsters of all allies, as well as their damage amplification. The formation effect is enhanced if Aphrodite is Dark-type."
    },
    {
        name: "Melody of Life Cycle",
        type: "Passive",
        summary: "Increases the health and defense of all allies.",
        note: "In the 5th Row, reduces damage taken by all allies and increases their attack-type active skill damage. The formation effect is enhanced if Aphrodite is Leaf-type."
    }
],
    image:"images/aphrodite.png"
},
{id:49,
    name:"Joan of Arc",
    faction:" Elgard",
    element: "☀️ Light - 💧Water ",
    class:" 🎇 Mage",
    role:"Support",
    tier: "B",
    rating:"🟣 B Tier",
    best: " Against light boss , PvP",

    tip:`Her kit is really strong against light enemies due to her huge af final dmg reduction against light bosses she can also buff teams final dmg against light boss and also solid option to use on PvP mage team.`,

 skills:[
    {
        name:"Sun Burst",
        type:"Active",
        summary:"Emits multiple rays of light that deal damage to enemies. Each ray stuns the target and increases the Defense of all allies for a set duration.",
        note:"Joan of Arc's Crit Rate increases for each ray of light."
    },

    {
        name:"Saintess of Purity",
        type:"Passive",
        summary:"Increases Joan of Arc's Health and Defense, and reduces the Final Damage taken by all party members from Light-type enemies.",
        note:"If there are 4 or more Mages in the party, reduces the number of Missile Penetrations Joan of Arc receives."
    },

    {
        name:"Barrier of Light",
        type:"Passive",
        summary:"When assigned to a Raid or World Boss party, reduces the damage taken by all party members from Light-type enemies based on Joan of Arc's Skill Level and Transcendence Stage.",
        note:"Every time the Active Skill is used, creates a Barrier of Light based on Joan of Arc's Defense. The Barrier multiplier increases for every Light-type character assigned to the party."
    },

    {
        name:"Backstab",
        type:"Passive",
        summary:"When Joan of Arc is assigned to the party, increases the Crit Damage of all party members based on her Skill Level and Transcendence Stage.",
        note:""
    },

    {
        name:"Goddess of War",
        type:"Passive",
        summary:"Blocks damage dealt to allies based on Joan of Arc's Transcendence Stage and increases their Health.",
        note:""
    }
],
 
    image:"images/joa.png"
},
{id:50,
    name:"Luna",
    faction:" Eastern Empire",
    element: "🟣 Dark - 🌿 Leaf",
    class:" 🎇 Mage",
    role:"Basic attack DPS , Farmer",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Mage dmg dealer , farming , PvP",

    tip:`She's mostly gets used in farming since she can clear full waves of enemy on almost any farming stages . She's also really strong in Pvp content as one of the best pvp team requires her.`,
skills: [
    {
        name: "Perfect Slash Black Moon",
        type: "Active",
        summary: "Deals damage to enemies in a straight line based on Luna's attack and monster penetration.",
        note: "Whenever an enemy is defeated by Luna's active skill or basic attack, the remaining cooldown of her active skill is reset. This reset can also activate when an ally defeats an enemy."
    },
    {
        name: "Tenfold Sword",
        type: "Passive",
        summary: "Increases Luna's crit rate and additional damage against boss monsters, and increases her number of attacks based on cooldown reduction.",
        note: "Her attacks gain additional effects based on additional damage against boss monsters, accuracy, and crit damage. The additional damage multiplier has a maximum limit."
    },
    {
        name: "Red Fox Mask",
        type: "Passive",
        summary: "Increases Luna's damage amplification and permanently puts her into the Red Fox state after using her active skill.",
        note: "While in the Red Fox state, Luna continuously consumes a portion of her maximum health in exchange for increased attack speed. Each hit increases her attack, crit damage, and damage amplification. These attack-related bonuses can stack up to a maximum number of times."
    },
    {
        name: "Contract With the Black Wolf",
        type: "Passive",
        summary: "Increases Luna's penetration and crit resistance, while granting different effects based on the attributes of party members.",
        note: "Fire adds additional damage based on penetration. Water reduces Luna's damage taken and increases her health and defense. Leaf increases her additional damage against normal monsters and reduces her skill cooldown. Light increases the evasion and defense of all allies while reducing the attack of all enemies. Dark causes enemies hit by Luna's active skill to deal reduced final damage."
    },
    {
        name: "Lonely and Elegant Wolf",
        type: "Passive",
        summary: "Increases Luna's health and defense while reducing the attack of all enemies.",
        note: "Enemies hit by Luna's active skill deal reduced final damage for a duration. When Luna enters PvP, protects Cain and allied Mages from incoming damage multiple times based on her transcendence stage, while also reducing the final damage taken by all allies."
    }
],
    image:"images/luna.png"
},
{id:51,
    name:"Hera",
    faction:" Olympus",
    element: "☀️ Light - 🌿 Leaf",
    class:" 🎇 Mage",
    role:"Support",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Mage team sustain , Cain buffing",

    tip:`Her kit is mainly based on buffing cain and also buffing the sustain of any team .`,
skills: [
    {
        name: "Radiance of Argos",
        type: "Active",
        summary: "Deals damage to enemies in a straight line and activates Poisonous Zone.",
        note: "Poisonous Zone deals continuous fixed damage to enemies and reduces their final damage. Afterwards, Hera becomes defenseless for a short period."
    },
    {
        name: "Golden Apple and Patera",
        type: "Passive",
        summary: "Increases EXP and Gold gain even when Hera is not assigned to the party.",
        note: "Allows Hera to damage enemies with the Weakness: Cain effect and increases the damage she deals to those targets based on cooldown reduction."
    },
    {
        name: "Guardian of Olympus",
        type: "Passive",
        summary: "Increases the stats of Cain and Hera based on the classes of characters assigned to the party.",
        note: "Warriors increase health and defense. Archers increase crit rate and crit damage. Mages reduce skill cooldown and increase attack-type active skill damage. Healers increase attack and additional damage against boss monsters."
    },
    {
        name: "Hydra's Immortal Barrier",
        type: "Passive",
        summary: "In Raid and World Boss battles, reduces damage taken by all party members from Leaf-type enemies and grants immunity to Deadly Poison.",
        note: "Using the active skill grants all allies a shield based on Hera's defense and monster penetration."
    },
    {
        name: "Power of Marriage and Family",
        type: "Passive",
        summary: "Applies additional effects to Cain based on the attributes of party members.",
        note: "Fire causes Ultimate Strike to stun the target while ignoring stun immunity. Water strengthens Slash and increases Cain's attack when it is used. Leaf grants Cain damage defenses when using Self Heal. Light causes Lightning to greatly reduce the final damage taken by all allies. Dark causes Summon Demon Sword to greatly increase Cain's final damage."
    }
],
    image:"images/hera.png"
},
{id:52,
    name:"Theia",
    faction:" Titan",
    element: "☀️ Light - 💧 Water",
    class:" 🎇 Mage",
    role:"Support",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Pvp , mage team support",

    tip:`Her kit is good for buffing offensive capabilities of mage team and she also good on pvp mage team as well.`,
skills: [
    {
        name: "Maelstrom of Creation and Destruction",
        type: "Active",
        summary: "Deals massive damage to enemies in front and stuns the target, ignoring stun immunity. Afterwards, repeatedly deals damage to the target and inflicts Electric Shock, increasing the final damage they take.",
        note: "When all Divine Powers are activated, the active skill's damage increases for every allied Mage, stacking multiple times."
    },
    {
        name: "Creator of Celestial Bodies",
        type: "Passive",
        summary: "Whenever Theia uses her active skill, she unleashes the Divine Powers in sequence: Creation, Radiance, Insight, Divinity, and Sky. Each unleashed Divine Power increases the number of Theia's attacks.",
        note: "If enough Mages or Titans are assigned to the party, all Divine Powers are unleashed immediately. Creation causes every hit to deal additional damage based on Theia's attack."
    },
    {
        name: "Balance of Light and Darkness",
        type: "Passive",
        summary: "For every allied Mage assigned to the party, increases the final damage dealt by all allies.",
        note: "Radiance further increases the effect."
    },
    {
        name: "Eyes that Pierce the Truth",
        type: "Passive",
        summary: "All of Theia's attacks are guaranteed to hit. For every Mage or Titan assigned to the party, reduces Theia's skill cooldown.",
        note: "If Cain is Water-type, Theia also becomes Water-type. Insight increases the monster penetration of all allies based on Theia's transcendence stage."
    },
    {
        name: "Symphony of the Moon and Stars",
        type: "Passive",
        summary: "Whenever Theia uses her active skill, permanently increases the attack and defense of all allies. The effect can stack multiple times.",
        note: "Divinity further increases the attack and defense of all allies."
    }
],
    image:"images/theia.png"
},

{id:53,
    name:"Ceres",
    faction:" Demon Empire",
    element: "🔥 Fire - 🟣 Dark ",
    class:" ⚔️ Warrior",
    role:"Basic Attack DPS",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Warrior team",

    tip:`Her kit is mainly based on basic attack dps but she becomes dps only if u have her on full warrior team . Or else she's also good for the damage defense she gives on active skill.`,
skills: [
    {
        name: "Graceful Pounce, Meow",
        type: "Active",
        summary: "Deals damage to enemies in front based on Ceres' attack and Cat's Claws.",
        note: "Afterwards, inflicts Hemorrhage on the target, dealing continuous damage based on Ceres' evasion."
    },
    {
        name: "Watch Out for the Claws, Meow!",
        type: "Passive",
        summary: "Each hit deals additional damage and grants Ceres Cat's Claw.",
        note: "Cat's Claw consumes all accumulated claws when using an active skill, increasing the active skill's damage based on the number of claws held. Cat's Claw can be stacked, and reaching maximum stacks stuns the target. The stun ignores stun immunity."
    },
    {
        name: "I'll Protect the Dark Lord, Meow!",
        type: "Passive",
        summary: "For every Warrior or Demonic Realm character in the party, increases the party's additional damage against boss monsters and reduces final damage taken.",
        note: "If the party has enough Warriors or Demonic Realm characters, these effects are increased and Ceres gains additional benefits. If Hanbyeol or Dark Lord is in the party, using an active skill grants all allies damage defense."
    },
    {
        name: "The Demon Forces Vanguard, Ceres!",
        type: "Passive",
        summary: "For every Warrior or Demonic Realm character in the party, increases all allies' additional damage against normal monsters and reduces their skill cooldowns.",
        note: "If the party has enough Warriors or Demonic Realm characters, these effects are increased and Ceres gains additional attack speed."
    },
    {
        name: "Time for a Hunt, Meow!",
        type: "Passive",
        summary: "For every Warrior or Demonic Realm character in the party, increases all allies' attack-type active skill damage and evasion.",
        note: "If the party has enough Warriors or Demonic Realm characters, these effects are increased and Ceres deals additional final damage to enemies."
    }
],
    image:"images/ceres.png"
},
{id:54,
    name:"Efreet",
    faction:" Elgard",
    element: "🔥 Fire",
    class:" ⚔️ Warrior",
    role:"Basic Attack DPS",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Killing leaf element enemies",

    tip:`Her kit is mainly based on basic attack dps and does bonus final dmg on leaf enemies and doesn't require full warrior team like Ceres. So you can pair her with other strong supports and sustain!`,

skills: [
    {
        name: "Predation of Flames, Ignis",
        type: "Attack-type Active",
        summary: "Deals massive damage to an enemy and burns the target. This skill is unaffected by cooldown reduction effects.",
        note: "Reduces Efreet's evasion and increases his final damage dealt to Dark-type enemies."
    },
    {
        name: "Blade of Condemnation, Ardvar",
        type: "Passive",
        summary: "Increases Efreet's accuracy, additional damage against boss monsters, and final damage dealt to Leaf-type enemies.",
        note: "If Cain is assigned to the party with Efreet's Blessing, Cain and Efreet deal increased final damage to Leaf-type enemies."
    },
    {
        name: "Blazing Blessing, Salamander",
        type: "Passive",
        summary: "Reduces damage taken by Efreet and increases his health and defense.",
        note: "Using the active skill grants Efreet a Blazing Blessing Shield. While the shield lasts, his final damage taken from Leaf-type enemies is reduced."
    },
    {
        name: "Spirit King of Fire, Efreet",
        type: "Passive",
        summary: "Increases Efreet's attack and critical damage while increasing the final damage he takes from Dark-type enemies.",
        note: "Rise of the Spirit King increases the final damage dealt by all allies to Leaf-type enemies."
    },
    {
        name: "Immortal Flame, Phoenix",
        type: "Passive",
        summary: "Greatly increases Efreet's attack when entering battle and increases his additional damage against normal monsters. Efreet permanently gains the Immortal Flame status.",
        note: "Immortal Flame increases Efreet's attack speed, causes his attacks to deal additional damage, and guarantees critical damage on all attacks."
    }
],

    image:"images/efreet.png"
},
{id:55,
    name:"Airi",
    faction:" Elgard",
    element: "💧Water - ☀️Light",
    class:" ⚔️ Warrior",
    role:"Basic Attack DPS",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Killing light element enemies",

    tip:`Her kit is mainly based on basic attack dps and does bonus final dmg on light enemies and doesn't require full warrior team like Ceres. So you can pair her with other strong supports and sustain!`,
 skills:[
    {
        name:"Last Judgment, Astrafe",
        type:"Active",
        summary:"Activates Last Judgment, Astrafe to deal massive damage to all enemies. This attack is guaranteed to deal Critical Damage.",
        note:""
    },

    {
        name:"The Judgment Sword of Light, Ceraunus",
        type:"Passive",
        summary:"Increases Airi's Attack, Crit Damage, and Attack Speed based on her Skill Level and Transcendence Stage.",
        note:"When assigned to the party in Dark Lord's Tower, increases the additional Boss Monster damage of Cain and Airi. Also reduces the Attack of all enemies."
    },

    {
        name:"Diomedes' Bronze Armor",
        type:"Passive",
        summary:"Increases Airi's Accuracy.",
        note:"Reduces the Attack of all enemies."
    },

    {
        name:"Aegis, the Ultimate Protection",
        type:"Passive",
        summary:"After Airi activates Last Judgment, Astrafe, reduces the damage taken by all allies and changes Airi's attacks to Aegis, the Ultimate Protection for a certain duration.",
        note:"Each Aegis strike deals additional damage based on Airi's Skill Level and Transcendence Stage and is guaranteed to deal Critical Damage. Also reduces the target's Defense for a certain duration."
    },

    {
        name:"Nectar, the Drink of the Gods",
        type:"Passive",
        summary:"Increases Airi's Final Damage dealt to Light-type enemies and reduces the Final Damage she takes from Light-type enemies.",
        note:"When Cain and Airi enter battle together, their additional damage against Boss Monsters increases."
    }
],

    image:"images/airi.png"
},

{id:56,
    name:"Rina",
    faction:" Eastern Empire",
    element: "🌿 Leaf - 🔥 Fire",
    class:" 🏹 Archer",
    role:"Basic Attack DPS",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Archer team dps",

    tip:`Her kit is mainly based on basic attack dps and also provide shield if full team is archer or eastern empire. She also increases bosses final dmg taken (like shock debuff) depending on how much accuracy she has.`,
 skills: [
    {
        name: "Holy Exorcistic Arrow",
        type: "Active",
        summary: "Deals damage to enemies in a straight line and sequentially applies harmful effects.",
        note: "Burns the target, dealing continuous damage based on Rina's attack and monster penetration while reducing recovery. If enough Archers are assigned to the party, the attack also stuns the target while ignoring stun immunity. The target additionally takes increased final damage. After using the skill, Rina becomes defenseless briefly."
    },
    {
        name: "Dance of the Sacred Flame",
        type: "Passive",
        summary: "For every Fire-type ally, increases the attack and accuracy of all allies.",
        note: "Also increases the attack and accuracy of all allies based on Rina's skill progression and cooldown reduction. Each hit deals additional damage based on attack-type active skill damage, up to a maximum multiplier."
    },
    {
        name: "Sacred Phoenix's Blessing",
        type: "Passive",
        summary: "For every Archer assigned to the party, increases Rina's attack-type active skill damage and reduces her skill cooldown.",
        note: "If all allies other than Cain are Archers or members of the Eastern Empire, using an active skill grants a shield to all allies based on Rina's defense and monster penetration. In Raid and World Boss battles, reduces damage taken by all party members from Fire-type enemies."
    },
    {
        name: "Demon Annihilating Flame",
        type: "Passive",
        summary: "For every Archer assigned to the party, increases the health and defense of all allies. Leaf-type Archers count as multiple Archers.",
        note: "Whenever anyone in the party defeats an enemy, Rina's attack increases and the effect can stack. After enough enemies are defeated, Rina's active skill cooldown is reset."
    },
    {
        name: "Blazing Immortal Flame",
        type: "Passive",
        summary: "Increases the damage amplification, penetration, and additional damage against boss monsters of all allies.",
        note: "After using her active skill, Rina enters the Immortal Flame state, continuously consuming a portion of her maximum health while increasing her attack speed."
    }
],

    image:"images/rina.png"
},

{id:57,
    name:"Gaia",
    faction:" Olympus",
    element: "🌿 Leaf",
    class:" 🏹 Archer",
    role:"Support",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Kasumi's damage defense invincible team,Pvp",

    tip:`Her kit is mainly for buffing archers attack smd also she synthesizes properly with with Kasumi's damage defense team . Gaia is also good for pvp for the 20 damage defense she gives to the team ( only for archers).`,
 skills: [
    {
        name: "Sonic Slash",
        type: "Attack-type Active",
        summary: "Increases Gaia's critical rate and casts Speed of Light, dealing damage to enemies while recovering the health of all allies. Deals additional damage and repeatedly stuns Leaf-type enemies.",
        note: "The health recovery effect increases for every Archer assigned to the party."
    },
    {
        name: "Primordial Arrow",
        type: "Passive",
        summary: "Increases Gaia's attack speed, missile penetrations, and critical rate.",
        note: ""
    },
    {
        name: "Blessing of Gaia",
        type: "Passive",
        summary: "Reduces damage Gaia takes from Leaf-type enemies. When Cain and Gaia enter battle together, both deal increased final damage to Leaf-type enemies.",
        note: "When Gaia is assigned to the party for Raid or World Boss battles, all party members take reduced damage from Leaf-type enemies."
    },
    {
        name: "Protection of the Earth",
        type: "Passive",
        summary: "Greatly increases the attack of all Archers, including Gaia, and reduces the damage taken by Cain and allied Archers.",
        note: ""
    },
    {
        name: "Goddess of Beginning",
        type: "Passive",
        summary: "Increases Gaia's penetration and grants Protection of the Earth, allowing it to block damage dealt to all Archers in the party.",
        note: ""
    }
],

    image:"images/gaia.png"
},

{id:58,
    name:"Rosie",
    faction:" Elgard",
    element: "🟣 Dark",
    class:" 🎇 Mage",
    role:"Support",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Buffing active skill damage of characters, Ghos bosses.",

    tip:`Her kit is mainly based on buffing active skill damage of any characters . After using her active skill , any character (like nera) that does it's active skill does bonus damage and can damage the boss through the active skill even if the boss has "Ghost" passive!`,
 skills: [
    {
        name: "Spirit Possession",
        type: "Active",
        summary: "Possesses an enemy, increasing the final damage they take. After the possession ends, Rosie gains increased attack and attack speed based on the target's attack.",
        note: "Ignores the target's stun immunity effect."
    },
    {
        name: "Dark Magic Research",
        type: "Passive",
        summary: "Increases the final damage dealt by all party members to Fire-type monsters when Rosie is assigned to the party.",
        note: "If Spirit Possession hits a Fire-type Raid Boss or World Boss, the target is stunned."
    },
    {
        name: "The Ghost's Blessing",
        type: "Passive",
        summary: "Greatly increases Rosie's health. When enough Mages are assigned to the party, Rosie takes fewer missile penetrations.",
        note: "After Rosie casts Spirit Possession, the next attack-type active skill used by another character deals increased damage, is guaranteed to hit, and guarantees a critical hit."
    },
    {
        name: "A Strange Grudge",
        type: "Passive",
        summary: "Greatly increases Rosie's additional damage against boss monsters, critical damage, and critical resistance.",
        note: "When enough Mages are assigned to the party, the attack of all enemies is reduced."
    },
    {
        name: "The Untouchable Body",
        type: "Passive",
        summary: "Greatly reduces damage taken by Rosie and greatly increases her penetration and defense.",
        note: ""
    }
],

    image:"images/rosie.png"
},

{id:59,
    name:"Helios",
    faction:" Elgard",
    element: "☀️Light - 🔥 Fire",
    class:" 🎇 Mage",
    role:"Nuke",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Killing leaf element enemies, Nuking, Territory",

    tip:`Her kit is mainly based on nuking but requires the target to be inflicted with burn dot effect. And she does bonus final dmg if the boss is Leaf element .`,
 skills: [
    {
        name: "Noble Sun that Illuminates Sin",
        type: "Active",
        summary: "Deals damage to an enemy based on Helios' attack-type active skill damage.",
        note: "If the target is burned, deals additional damage based on monster penetration and stuns the target. The stun ignores stun immunity."
    },
    {
        name: "Judgment Strike of the Sun",
        type: "Passive",
        summary: "Reduces Helios' attack speed, but each hit deals additional damage based on penetration."
    },
    {
        name: "Radiant Oath",
        type: "Passive",
        summary: "Grants different effects depending on Helios' attribute.",
        note: "Fire increases Helios' attack-type active damage. If all allies are Fire-type, increases Helios' attack speed and number of attacks. Light increases the attack-type active damage of all allies, with an additional increase if all allies are Light-type. Using a skill grants all allies a shield based on health and monster penetration. Under certain party attribute or Mage conditions, allies take greatly reduced final damage."
    },
    {
        name: "Harmonizer of Sun and Light",
        type: "Passive",
        summary: "Grants special effects based on Cain's attribute.",
        note: "Fire increases Helios' attack-type active damage. Water increases crit resistance. Leaf grants all allies damage defense when an active skill is used. Light reduces Helios' skill cooldown. Dark grants all allies Radiant Touch when an active skill is used; when a target dies, restores health and creates a shield."
    },
    {
        name: "Noble Sun Goddess",
        type: "Passive",
        summary: "Applies additional effects to Cain's active skills.",
        note: "Summon Demon Sword resets Helios' active skill cooldown. Ultimate Strike reduces the target's defense. Self Heal increases allies' defense. Lightning inflicts Electric Shock, dealing continuous damage and increasing damage taken by enemies. Slash reduces the target's attack and can stack."
    }
],

    image:"images/helios.png"
},

{id:60,
    name:"Hanbyeol",
    faction:" Demon Empire",
    element: " 🌍 All",
    class:" 💕 Healer",
    role:"Support",
    tier: "B",
    rating:"🟣 B Tier",
    best: "Buffing mono element teams.",

    tip:`Her kit is mainly based on buffing mono element teams . And team members get bonus buffs if they are from Elgard or Demon Empire factions . She's also good for blocking ultimate of Airi world boss/Challenge raid.`,
skills: [
    {
        name: "Everyone, Hanbyeol Has Arrived!",
        type: "Active",
        summary: "Continuously deals damage to all enemies while blocking incoming damage to all allies. Afterward, grants all allies a shield based on Hanbyeol's health and monster penetrations.",
        note: "Does not reduce the cooldown when an ally uses an active skill and is unaffected by buff duration and cooldown reduction effects."
    },
    {
        name: "Ready to Shine?",
        type: "Passive",
        summary: "Hanbyeol changes to the same attribute as Cain. If enough allies share the same attribute, greatly increases the attack of all allies.",
        note: "The effect is greatly amplified when the target belongs to Elgrad or the Demonic Realm."
    },
    {
        name: "Let's Go! The Stage Is Ours!",
        type: "Passive",
        summary: "Increases the damage amplification and damage reduction of all allies.",
        note: "The effect is greatly amplified when the target belongs to Elgrad or the Demonic Realm."
    },
    {
        name: "Spotlight's On, Are You Ready?",
        type: "Passive",
        summary: "Increases the attack of all allies in Dark Lord's Tower and Abyss.",
        note: "The attack increase also applies even when Hanbyeol is not assigned to the party. The effect is further amplified when the target belongs to Elgrad or the Demonic Realm."
    },
    {
        name: "Come On, Everyone! Shine With Me!",
        type: "Passive",
        summary: "Provides different bonuses to all allies based on the classes assigned to the party. Warriors gain defense and evasion, Archers gain accuracy and monster penetrations, Mages gain attack-type active skill damage, and Healers gain critical resistance and Cain's damage amplification.",
        note: ""
    }
],
    image:"images/han.png"
},
{id:61,
    name:"Psyche",
    faction:" Olympus",
    element: " 🔥 Fire - 🟣 Dark",
    class:" 🏹 Archer",
    role:"Support",
    tier: "A",
    rating:"🔵 A Tier",
    best: "Against Fire/Dark element bosses ,stun immune support",

    tip:`Her kit is mainly based on increasing team's final damage against dark/fire element opponents. And also she provides team stun immunity buff . And for some characters like Dark element eos or Seah , Psyche is a must have!`,

 skills: [
    {
        name: "Psyche's Four Tasks",
        type: "Attack-type Active",
        summary: "Deals massive damage to an enemy, with greatly increased damage against stunned enemies.",
        note: "Unaffected by cooldown reduction effects. When entering battle with Eros, Psyche's active skill is guaranteed to deal critical damage and she takes greatly reduced damage. If the party contains all five attributes or enough Archers, Psyche enters battle with all Four Tasks completed."
    },
    {
        name: "First Task: Sorting Grain",
        type: "Passive",
        summary: "For every Archer assigned to the party, increases Psyche's missile penetrations.",
        note: "Whenever an active skill is used, Psyche performs the Four Tasks in sequence. Each completed task activates its additional effects and increases Psyche's number of attacks. The tasks can be performed multiple times."
    },
    {
        name: "Golden Fleece",
        type: "Passive",
        summary: "Increases Psyche's attack and additional damage against normal monsters while reducing the final damage taken by all allies from Dark-type enemies.",
        note: "Second Task: Gathering the Golden Fleece increases the final damage dealt by all allies to Fire and Dark-type enemies."
    },
    {
        name: "Third Task: Fetching Water from the River",
        type: "Passive",
        summary: "Increases attack-type active skill damage and accuracy. In Raid or World Boss battles, reduces damage taken by all allies from Fire-type enemies.",
        note: "Third Task: Fetching Water from the River grants all allies immunity to stun effects."
    },
    {
        name: "Last Task: Retrieving a Sample of Beauty",
        type: "Passive",
        summary: "Increases Psyche's critical damage and additional damage against boss monsters while reducing the final damage taken by all allies from Fire-type enemies.",
        note: "Fourth Task: Retrieving a Sample of Beauty causes a Light-type boss to become inactive after Psyche uses her active skill. If Eros is assigned to the party, the inaction duration is reduced."
    }
],

    image:"images/psyche.png"
},
{id:62,
    name:"Yui",
    faction:" Eastern Empire",
    element: " 🌿 Leaf - 🔥 Fire - 💧 Water",
    class:" 💕 Healer",
    role:"Support",
    tier: "A",
    rating:"🔵 A Tier",
    best: "Stun immune support.",

    tip:`She provides team stun immunity buff . And for some characters like Dark element eos or Seah , Yui is a must have!`,
 skills:[
    {
        name:"Heal",
        type:"Active",
        summary:"Recovers the Health of all party members multiple times based on Yui's Attack.",
        note:""
    },

    {
        name:"Whirlwind",
        type:"Passive",
        summary:"Increases Yui's Healing Amount and the Health and Defense of all allies based on Yui's Level and Skill Level.",
        note:"When the boss is Water or Leaf-type, the effect changes to recover the Health of all allies."
    },

    {
        name:"Shamaness of the Eastern Empire",
        type:"Passive",
        summary:"When assigned to the party, increases the Crit Rate and Accuracy of all party members.",
        note:"When assigned to the party in Raid or World Boss, reduces the damage taken by all party members from Leaf and Water-type enemies based on Yui's Skill Level and Transcendence Stage."
    },

    {
        name:"Yui's Feelings",
        type:"Passive",
        summary:"Reduces the damage taken by Cain based on Yui's Transcendence Stage.",
        note:"Increases Cain's Health and Defense based on Yui's Level and Skill Level."
    },

    {
        name:"Godlike",
        type:"Passive",
        summary:"Increases Yui's Healing Amount based on her Level and Skill Level, and increases Cain's Final Attack based on Yui's Skill Level and Transcendence Stage.",
        note:"Makes all allies immune to Stun effects."
    }
],

    image:"images/yui.png"
},
{id:63,
    name:"Persephone",
    faction:" Eastern Empire",
    element: " 🟣 Dark - 🔥 Fire",
    class:" 💕 Healer",
    role:"Support",
    tier: "A",
    rating:"🔵 A Tier",
    best: "Team revive.",

    tip:`Her kit is mainly useful because how she revives any characters after it dies and also provides big enough shield so that you sustain . pretty solid option to use with Nera nuke team`,
skills: [
    {
        name: "The Shining Star of the Netherworld",
        type: "Active",
        summary: "Deals damage to enemies based on the number of Dark or Fire-type characters in the party and grants all allies Crescent Moon of Reincarnation.",
        note: "Crescent Moon of Reincarnation activates when an ally takes fatal damage, restoring their health and granting them Vine of Life. Shield. If the party has enough Dark or Fire-type characters, grants all allies Star of the Netherworld Damage Defense, which blocks incoming damage. Persephone also gains increased active skill damage based on the number of Healer, Dark-type, or Fire-type characters in the party. When entering PvP, grants all allies Crescent Moon of Reincarnation."
    },
    {
        name: "Four Pomegranate Seeds",
        type: "Passive",
        summary: "Sets Persephone's evasion to zero and causes her to consume a pomegranate seed whenever she uses her active skill.",
        note: "Persephone becomes inactive after consuming a seed and is unaffected by cooldown reduction effects. The number of Dark or Fire-type characters increases her active skill's damage defenses and reduces the duration of her inaction. If the party has enough Dark or Fire-type characters, basic attacks restore the health of all allies."
    },
    {
        name: "Vines Full of Life",
        type: "Passive",
        summary: "Increases the health and defense of all allies.",
        note: "If the active skill hits a Dark-type Raid Boss or World Boss, stuns the target while ignoring stun immunity. If the party has enough Dark or Fire-type characters, using the active skill grants all allies Vine of Life. Shield."
    },
    {
        name: "Censer of Death and Soul",
        type: "Passive",
        summary: "In Raid and World Boss battles, reduces damage taken by all party members from Dark-type enemies.",
        note: "Also increases the damage amplification and damage reduction of all allies. These effects become stronger based on Persephone's skill level, transcendence stage, and the number of Dark or Fire-type characters in the party."
    },
    {
        name: "Queen of the Underworld",
        type: "Passive",
        summary: "Increases the attack, crit rate, and crit damage of all allies.",
        note: "For every Dark or Fire-type character in the party, increases the crit resistance of all allies and their final damage dealt to enemies."
    }
],
    image:"images/persephone.png"
},
{id:64,
    name:"Homura",
    faction:" Eastern Empire",
    element: " 🔥 Fire",
    class:" 🏹 Archer",
    role:"Nuke ,Support",
    tier: "A",
    rating:"🔵 A Tier",
    best: "Dark-Fire-Leaf element bosses, Archer team.",

    tip:`She provides team various buffs depending on character's position. And also nukes dark - fire - leaf element opponents with decent amount of damage!`,
 skills:[
    {
        name:"Troubleshooting",
        type:"Active",
        summary:"Deals damage to enemies in front based on Homura's Attack. Deals additional damage if the target is Leaf or Fire-type, and is guaranteed to hit and deal Critical Damage.",
        note:""
    },

    {
        name:"Contango",
        type:"Passive",
        summary:"Homura deals damage several times her Attack with each attack. Increases the Attack and Crit Damage of all party members.",
        note:"Additionally increases the Attack and Crit Damage of party members in the 3rd row, further increases the Attack and Crit Damage of party members in the 4th and 5th rows, and increases the Penetration of party members in the 4th and 5th rows."
    },

    {
        name:"Backwardation",
        type:"Passive",
        summary:"Increases the HP and Defense of all party members.",
        note:"Additionally increases the HP and Defense of party members in the 3rd row, with further increases for party members in the 1st and 2nd rows."
    },

    {
        name:"Market Maker",
        type:"Passive",
        summary:"Increases the Accuracy and Crit Rate of Warriors in the party, and increases the Evasion and Crit Resist of Archers.",
        note:"Reduces the number of enemy Missile Penetrations and increases Homura's Missile Penetration."
    },

    {
        name:"Package Deal",
        type:"Passive",
        summary:"Increases the Crit Damage of Eastern Empire Archers and the Attack of Eastern Empire Fire-type party members. Also increases the Attack-type Active Skill Damage of Fire-type Archers.",
        note:"Homura's Attack Count increases for every Eastern Empire party member."
    }
],

    image:"images/homaru.png"
},
{id:65,
    name:"Yura",
    faction:" Eastern Empire",
    element: " 🌿 Leaf",
    class:" ⚔️ Warrior",
    role:"Sustain, Support, Basic Attack Dps",
    tier: "A",
    rating:"🔵 A Tier",
    best: "Evasion based dps , enemy damage nullification.",

    tip:`She's quiet strong basic attack dps scaling with evasion stats and also can provide shields. She can also enemies final dmg taken (like shock debuff) scaling with how much penetration she has . And also ! She has a unique mechanic which is , if u use her on 2nd slot of the team , she stuns herself after using active skill but also forces all enemy to attack her. During this state, every attack of enemies will just miss!`,
 skills:[
    {
        name:"Whispers Sweeter Than Death",
        type:"Active",
        summary:"Deals powerful damage to enemies in front and inflicts the Deadly Poison status on them.",
        note:"Enemies affected by Deadly Poison take fixed damage at regular intervals. Each time Yura uses an Active Skill, the damage interval becomes shorter, up to a maximum stack limit."
    },

    {
        name:"Dance of Madness",
        type:"Passive",
        summary:"Increases Yura's Attack Speed. Whenever Yura hits an enemy, her Attack and Damage Amplification increase, up to a maximum stack limit.",
        note:"Each time Yura eliminates an enemy, her Attack increases, up to a maximum stack limit."
    },

    {
        name:"White Snake's Scales",
        type:"Passive",
        summary:"Increases Yura's Attack-type Active Skill Damage and reduces the damage and Skill Cooldown Yura receives for each allied Warrior assigned to the party.",
        note:"If all allies except Cain are Warriors or from the Eastern Empire, Yura's Active Skill grants all allies a shield. Eastern Empire heroes include Rina, Yui, Luna, Haru, Miyu, and Lyn."
    },

    {
        name:"Venomous Seal",
        type:"Passive",
        summary:"The activation chance of Venomous Seal increases based on Yura's Skill Level and Transcendence Stage. When Yura attacks while Venomous Seal is active, she deals powerful damage and increases the Final Damage received by the target for a certain duration.",
        note:"When Cain uses Ultimate Strike, Yura's Active Skill Cooldown is reset. Evasion has diminishing returns: above 100%, only 50% of the value exceeding 100% is added, and above 200%, only 25% of the value exceeding 200% is added."
    },

    {
        name:"Cunning Charm",
        type:"Passive",
        summary:"For each allied Leaf-attribute character or Warrior assigned to the party, reduces the Final Damage taken by all allies and increases their Defense. If the target is a Leaf-attribute Warrior, the effect is doubled.",
        note:"Charm activates when Yura is in the 2nd row. While in Charm, Yura cannot receive Critical Damage. When she uses an Active Skill, she becomes unable to attack temporarily while taking all damage meant for the party and evading all attacks. She cannot evade status damage such as Burn, Rain, Deadly Poison, or certain instant-death execution patterns."
    }
],

    image:"images/yura.png"
},
{id:66,
    name:"Danah",
    faction:" Eastern Empire",
    element: "🔥 Fire",
    class:" ⚔️ Warrior",
    role:"Burst dps",
    tier: "SS",
    rating:"🔥 SS Tier",
    best: "Any content except pvp (can also nuke weakness cain Bosses!",

    tip:`She's current the strongest burst dps out there exceeding Nera's dmg but highly reqires her to be at T10. So yeah not f2p friendly like nera... Although yeah , weakness cain will be nothing to you later once you have her at t10!`,
 skills:[
    {
        name:"Take this!",
        type:"Active",
        summary:"Hits enemies in front, lowers their DEF, and deals more damage when they already have certain debuffs.",
        note:"Gets stronger against enemies affected by Burn, Hemorrhage, Deadly Poison, Electric Shock, or Curse."
    },

    {
        name:"Weapon Master",
        type:"Passive",
        summary:"Increases Danah's Penetration and reduces the number of missile projectiles she takes.",
        note:"The missile reduction becomes even stronger when your team has 4+ Eastern Empire or Warrior characters."
    },

    {
        name:"I Made It Myself!",
        type:"Passive",
        summary:"Increases Danah's DEF and Penetration.",
        note:"When Danah fights alongside Cain, both Danah and Cain receive additional DEF and Penetration."
    },

    {
        name:"Fixer of the East",
        type:"Passive",
        summary:"Increases Danah's DEF, makes her immune to several status effects, and boosts the ATK of allied Eastern Empire and Warrior characters.",
        note:"Also increases Cain's ATK."
    },

    {
        name:"I Won't Miss This Time!",
        type:"Passive",
        summary:"Allows Danah to damage enemies affected by Weakness: Cain. Her Active skill also gives the entire team a shield.",
        note:"The shield scales with Danah's DEF and Penetration."
    }
],

    image:"images/danah.png"
},
{id:67,
    name:"Eve",
    faction:" Olympus",
    element: " 💧 Water",
    class:" 🏹 Archer",
    role:"Support, Burst dps",
    tier: "A",
    rating:"🔵 A Tier",
    best: "Water / light element boss , Water/light/archer team buffing.",

    tip:`Her kit is mainly based on buffing water/light/archer team and also makes team do alot of bonus final if they are light/water element . She also does alot burst damage if the target is inflicted with Rain dot effect!`,
skills:[
    {
        name:"Memories Turn Into Song",
        type:"Active",
        summary:"Deals powerful damage to enemies in front based on Eve's Attack.",
        note:"If the target has the Rain effect, deals increased damage and stuns the target for a set duration, ignoring Stun Immunity. After using the Active Skill, grants all allies a protective shield for a set duration."
    },

    {
        name:"Token of Connection",
        type:"Passive",
        summary:"Reduces enemy Missile Penetration and increases the Final Damage dealt to Water and Light-type enemies.",
        note:"For each Water, Light, or Archer-class ally in the party, reduces the damage taken by all allies from Breath Attacks cast by Water and Light bosses."
    },

    {
        name:"Awakening Harmony",
        type:"Passive",
        summary:"For each Water, Light, or Archer-class ally assigned to the party, reduces Eve's Skill Cooldown and increases the Accuracy and Attack-type Active Skill Damage of all allies.",
        note:""
    },

    {
        name:"Unending Waves",
        type:"Passive",
        summary:"Increases the Final Damage dealt by all allies to Water and Light-type enemies.",
        note:"When Eve is in a Guild Territorial War, extends the battle time when fighting against Water or Light-type bosses."
    },

    {
        name:"Song That Pierces Memories",
        type:"Passive",
        summary:"For every Water, Light, or Archer-class ally assigned to the party, increases the Monster Penetration of all allies.",
        note:"Also increases the Health and Defense of all allies."
    }
],
    image:"images/eve.png"
},
{id:68,
    name:"Nyx",
    faction:" Titan",
    element: " 🟣 Dark",
    class:" 🏹 Archer",
    role:"Basic attack dps , Farmer",
    tier: "A",
    rating:"🔵 A Tier",
    best: "Archer dps , Farmiy",

    tip:`She's mostly gets used in farming since she can clear full waves of enemy on almost any farming stages. She also can be used as basic attack dps too !`,
 skills:[
    {
        name:"Dark Photon Emission",
        type:"Active",
        summary:"Deals powerful damage to enemies in front based on Nyx's Attack.",
        note:"When there are 4 Archer-class party members including Nyx, Dark Photon Emission is guaranteed to hit and deal Critical Damage."
    },

    {
        name:"Void",
        type:"Passive",
        summary:"Increases Nyx's Attack-type Active Skill Damage.",
        note:"When there are 4 or more Dark-type party members including Nyx, increases the Attack of all party members."
    },

    {
        name:"Cold Dark Matter",
        type:"Passive",
        summary:"Increases the Crit Rate of Dark-type party members.",
        note:"Also increases the Crit Damage of Dark-type party members."
    },

    {
        name:"Black Body",
        type:"Passive",
        summary:"Increases Nyx's Attack Hit Count for each Archer-class party member.",
        note:"For each Archer-class party member, Nyx deals additional damage based on her Attack to enemies with every hit."
    },

    {
        name:"Singularity",
        type:"Passive",
        summary:"Increases the Attack of Nyx and Cain.",
        note:"Also increases the Penetration of Nyx and Cain."
    }
],

    image:"images/nyx.png"
},
{id:69,
    name:"Jouy",
    faction:" Demon empire",
    element: " 🔥 Fire - 🟣 Dark",
    class: "⚔️ Warrior",
    role:"Basic attack dps , support",
    tier: "A",
    rating:"🔵 A Tier",
    best: " Warrior team",

    tip:`She mostly gets used for her dark form for the final attack support she provides but her Fire element is also strong as a basic attack dps even for f2p players ! And her dmg increases overtime.`,
skills:[
    {
        name:"Good Night, Let's Be Together Forever",
        type:"Active",
        summary:"Deals powerful damage to enemies in front based on Jouy's Attack. If the target is affected by Curse, Burn, or Bleeding, the damage increases based on the number of Demonic Realm allies.",
        note:"If Jouy is Dark-type, her Active Skill temporarily stuns the target and ignores Stun Immunity."
    },

    {
        name:"A Forgotten Name, A Heart Left Behind",
        type:"Passive",
        summary:"Jouy's attribute changes based on Cain's attribute. If Cain is Fire-type, Jouy becomes Fire-type; otherwise, she becomes Dark-type.",
        note:"Dark · Corruption: Using the Active Skill increases the Attack of all allies and grants them a shield based on the number of Demonic Realm allies, but Jouy becomes inactive temporarily. Fire · Contract: Using the Active Skill increases Jouy's Attack Speed temporarily, and her normal attacks during this period have a chance to grant Lifesteal."
    },

    {
        name:"Now, It's Time To Sleep",
        type:"Passive",
        summary:"Reduces Jouy's Attack Speed but increases her number of attacks as her Cooldown is reduced. Increased attack hits allow multiple damage instances per strike.",
        note:"Jouy deals additional damage based on her strike animations. First hit: additional damage to normal monsters based on Attack. Second hit: additional damage based on Evasion Rate and Attack. Third hit: additional damage to boss monsters based on Attack."
    },

    {
        name:"I'll Wait for You Forever",
        type:"Passive",
        summary:"Even when not assigned to a party, increases the Attack of all allies during battles in Ghoul's Chest and Demon Tower.",
        note:"When Jouy participates in Ghoul's Chest or Demon Tower, she further increases the Attack of all allies. When assigned to Ghoul's Chest against a Leaf or Fire-type boss, she also increases the battle time."
    },

    {
        name:"Because I Love You, I Want To Kill You",
        type:"Passive",
        summary:"Each time Jouy lands a hit, increases her Attack and Crit Damage, up to a maximum stack limit.",
        note:"Every certain number of basic attacks resets the cooldown of Jouy's Active Skill. Each time Jouy or an ally defeats an enemy, Jouy's Attack increases, up to a maximum stack limit."
    }
],
    image:"images/jouy.png"
},
{id:70,
    name:"Lilia",
    faction:" Demon empire",
    element: " 🔥 Fire - 🌿 Leaf",
    class: "⚔️ Warrior",
    role:"Basic attack dps ",
    tier: "A",
    rating:"🔵 A Tier",
    best: " Slaying Water/Leaf Bosses",

    tip:`She mostly gets used for her leaf form and with it she can punish Leaf/Water bosses really hardly and her damage increases the more active skill she uses`,

    image:"images/lilia.png"
},
  {id:71,
    name:"Cain",
    faction:" Elgard",
    element: "🌍 All",
    class:" ⚔️ Warrior",
    role:"Haste dps, tank ,support",
    tier: "C",
    rating:"🟠 C Tier",
    best: "Best at eating 1 slot of the team all the time...",

    tip:`Cain is used for stalling the timer and he can support the team with signature weapon he has.`,
   skills: [
    {
        name: "Summon Demon Sword",
        type: "Active",
        summary: "Summons a demon sword that increases Cain's Attack Speed and Attack by 201% for 20 s."
    },
    {
        name: "Bravery",
        type: "Passive",
        summary: "Increases Defense by 401%."
    },
    {
        name: "Indomitable",
        type: "Passive",
        summary: "Increases Health by 401%."
    },
    {
        name: "Twin Sword Mastery",
        type: "Passive",
        summary: "Increases Accuracy by 401%."
    },
    {
        name: "Swordmaster",
        type: "Passive",
        summary: "Increases Attack by 401%."
    },
     ],
     image:"images/leafcain.png"
  },
{id:72,
    name:"Seah",
    faction:" Eastern Empire",
    element: " 🟣 Dark - 🌿 Leaf",
    class: "🏹 Archer",
    role:"Basic attack dps ",
    tier: "A",
    rating:"🔵 A Tier",
    best: " Slaying Water/Leaf/Dark/Fire bosses",

    tip:`She's really strong to encounter fire-leaf-dark-water element bosses . But do remember that that her team must contain Yui or Psyche. Or else she'll be good as none existence..`,
skills: [
    {
        name: "A Radiant Cherry Blossom",
        type: "Active",
        summary: "Deals massive damage to enemies in front while consuming all of Seah's health.",
        note: "Deals increased damage against stunned enemies. Afterwards, scatters cherry blossoms that continuously damage all enemies while Seah becomes defenseless. The skill's health consumption and defensive drawbacks can be negated under certain Eastern Empire party conditions."
    },
    {
        name: "Lost Petal of Innocence",
        type: "Passive",
        summary: "After Seah uses her active skill, every hit deals additional damage based on her crit rate and accuracy.",
        note: "When fighting Light-type bosses, Seah becomes defenseless and cannot receive shield effects. If enough allies excluding Cain are members of the Eastern Empire, Seah avoids becoming defenseless and can receive shield effects."
    },
    {
        name: "Soul Devoted to Darkness",
        type: "Passive",
        summary: "Seah's abilities scale with her transcendence stage and her attribute changes if Cain is Dark-type.",
        note: "If Cain is Leaf-type, all allies deal increased final damage to Leaf and Water-type enemies. If Cain is Dark-type, Seah deals greatly increased final damage to Dark and Fire-type enemies."
    },
    {
        name: "Unrivaled Beauty",
        type: "Passive",
        summary: "Increases Seah's stats based on the attributes, classes, and affiliations of allies assigned to the party.",
        note: "Leaf or Dark allies increase Seah's crit rate and can stack. Archers increase her attack-type active skill damage and can stack. Eastern Empire allies increase her accuracy and can stack."
    },
    {
        name: "Radiance and Transience of Life",
        type: "Passive",
        summary: "Sets Seah's evasion rate to zero while greatly reducing her skill cooldown and increasing her damage amplification."
    }
],
    image:"images/seah.png"
}

];

const couponCodes = [
    {
        code: "SUPERSEP26",
        rewards: "700 Ruby",
        expires: "2026-09-04"
    },

    {
        code: "GILTBOOST1",
        rewards: "2000 Ruby",
        expires: "2026-09-15"
    }
];