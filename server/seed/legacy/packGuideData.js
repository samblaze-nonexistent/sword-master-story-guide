/* =========================================
   🐋 LUNAARCHIVE PACK GUIDE DATA
   =========================================
   Prototype data supplied by the Pack Guide author.
   ADC is the actual in-game purchase currency.
   ========================================= */

const PACK_GUIDE_DATA = [
    {
        id: "languid-waves",
        name: "Languid Waves Pack",
        category: "limited",
        priceADC: 560,
        f2pTier: "S",
        p2wTier: "OP",
        purchaseLimit: 1,
        availability: "Available from September 16, 2026 • Expiration currently unknown",
        contents: [
            ["💎", "16,000 Ruby", "character"],
            ["🔑", "40 Silver Key", "character"],
            ["🔑", "40 Golden Key", "stones"],
            ["🗝️", "6 Amber Key", "weaponArmor"],
            ["👻", "200 Rare Soul", "misc"],
            ["✨", "200,000 Golden Powder", "potential"]
        ],
        notes: "A strong, budget-friendly option for Dolphins and low spenders. Provides general progression through characters, potential, Demon Tower/event resources, and stone progress."
    },
    {
        id: "golden-seal",
        name: "Golden Seal Pack",
        category: "limited",
        priceADC: 260,
        f2pTier: "S",
        p2wTier: "A",
        purchaseLimit: 1,
        availability: "Limited rotation • Exact expiration currently unknown",
        contents: [
            ["📈", "+40 Pickup Gauge", "character"],
            ["⚡", "4,000 Stamina", "misc"],
            ["🎟️", "50x 5 Star Tickets", "character"],
            ["🔑", "20 Silver Key", "character"],
            ["🔑", "20 Golden Key", "stones"],
            ["🗡️", "80x 5 Star Weapon Box", "weaponArmor"]
        ],
        notes: "Extremely budget-friendly and especially useful for newer accounts. F2P players can use Silver Keys for Snowflakes; P2W players can convert keys into Purple Souls."
    },
    {
        id: "master-pack-chain",
        name: "Starter → Advanced → Master Pack Chain",
        category: "oneTime",
        priceADC: 3370,
        f2pTier: "B",
        p2wTier: "A",
        purchaseLimit: 1,
        chain: [
            {
                name: "Starter Pack",
                priceADC: 40,
                contents: "20% XP buff • 300 Stamina • 270 Ruby • 4 Star Ticket • 3x 3/5 Star Equip Boxes"
            },
            {
                name: "Advanced Pack",
                priceADC: 830,
                contents: "20% Gold buff • 900 Stamina • 2,700 Ruby • 2x 4 Star Ticket • 1x 5 Star Equip Box"
            },
            {
                name: "Master Pack",
                priceADC: 2500,
                contents: "+1 Raid entry • 3,000 Stamina • 9,000 Ruby • 1x 5 Star Ticket • 3x 5 Star Equip Box"
            }
        ],
        contents: [],
        notes: "The next pack only appears after buying the previous one. Recommended only AFTER buying the 5th raid entry (Adolph's Come-Here Pack), because this chain is more expensive."
    },
    {
        id: "ceres-meow",
        name: "Ceres' Meow Pack",
        category: "oneTime",
        priceADC: 830,
        f2pTier: "A",
        p2wTier: "OP",
        purchaseLimit: 1,
        contents: [
            ["💎", "28,000 Ruby", "character"],
            ["✨", "200,000 Golden Powder", "potential"],
            ["🔑", "30 Silver Key", "character"],
            ["🔑", "30 Golden Key", "stones"],
            ["⚡", "18,000 Stamina", "misc"]
        ],
        notes: "A strong complimentary pack, especially for whales who can convert the resources. It becomes more worthwhile after similar counterparts such as Nera's Lecture Pack or Languid Waves Pack."
    },
    {
        id: "neras-lecture",
        name: "Nera's Lecture Pack",
        category: "monthly",
        priceADC: 1100,
        f2pTier: "A",
        p2wTier: "OP",
        purchaseLimit: 5,
        contents: [
            ["💎", "25,000 Ruby", "character"],
            ["🗡️", "250x Weapon Box", "weaponArmor"],
            ["👻", "500x Rare Soul", "misc"],
            ["✨", "200,000 Golden Powder", "potential"],
            ["🔑", "45 Silver Key", "character"]
        ],
        notes: "The strongest complimentary pack for established accounts focusing on other progression areas, especially Potential. Its ranking goes down for new/F2P players who usually prioritize 5 Star Character Tickets."
    },
    {
        id: "summer-bikini-2",
        name: "Summer Bikini Pack 2",
        category: "monthly",
        priceADC: 2800,
        f2pTier: "OP",
        p2wTier: "OP",
        purchaseLimit: 1,
        contents: [
            ["💎", "20,000 Diamonds", "weaponArmor"],
            ["🔑", "200 Silver Key", "character"],
            ["🔑", "200 Golden Key", "stones"],
            ["🗝️", "50 Amber Key", "weaponArmor"],
            ["☀️", "10,000 Token of the Sun", "weaponArmor"],
            ["📦", "10x Elgard's Treasure Chest", "weaponArmor"]
        ],
        notes: "Described as the strongest pack overall. A strong first monthly pickup for players willing to spend more, with a broad mix of resources for account progression."
    },
  {
        id: "ripened-fields",
        name: "Ripened Fields Pack",
        category: "limited",
        priceADC: 560,
        f2pTier: "S",
        p2wTier: "OP",
        purchaseLimit: 1,
        availability: "Available from October 14, 2026 • Expiration currently unknown",
        contents: [
            ["📈", "+60 Pickup Gauge", "character"],
            ["🔑", "40 Silver Key", "character"],
            ["🔑", "40 Golden Key", "stones"],
            ["🗝️", "6 Amber Key", "weaponArmor"],
            ["👻", "200 Rare Soul", "misc"],
            ["✨", "200,000 Golden Powder", "potential"]
        ],
        notes: "This pack is a strong and budget friendly to Dolphins and low spenders in this game and rewards you with resources for general progress (characters via Snowflakes from Silver Keys and potential with the Golden Powder) while also boosting your pickup gauge to get you closer to summon your desired characters and Amber Keys for the Demon Tower/ Event Coins and Gold Keys for your Stone progress via Purple Souls."
  },
  {
        id: "reclaimed-fields",
        name: "Reclaimed Fields Pack",
        category: "limited",
        priceADC: 260,
        f2pTier: "S",
        p2wTier: "S",
        purchaseLimit: 1,
        availability: "Limited rotation • Exact expiration currently unknown",
        contents: [
            ["💎", "8,000 Ruby", "character"],
            ["🗝️", "2 Amber Key", "weaponArmor"],
            ["🎟️", "40x 5 Star Tickets", "character"],
            ["🔑", "25 Silver Key", "character"],
            ["🔑", "25 Golden Key", "stones"],
            ["🗡️", "80x 5 Star Weapon Box", "weaponArmor"]
        ],
        notes: "Extremely budget friendly pack that gives your account a small, but considerable boost (especially when starting out). 5 Star Tickets, a few Keys and Weapon Boxes ensure your account gets ready to have most of the needed items you want as a new player. P2W players should pick this up, if they havent finished all characters to T10 and convert their keys into Purple Souls, F2P wants to do the same, but convert Silver Keys into Snowflakes for roughly 12 extra 5 Star Tickets and 12.000 bonus rubies."
  },
  {
        id: "Neras-lecture",
        name: "Nera's Lecture Pack",
        category: "monthly",
        priceADC: 1100,
        f2pTier: "A",
        p2wTier: "OP",
        purchaseLimit: 5,
        contents: [
            ["💎", "25,000 Ruby", "character"],
            ["🔑", "45 Silver Key", "character/stone"],
            ["🗡️", "250 5 Star Weapon Box", "weaponArmor"],
            ["🗝️", "500 Rare Soul", "misc"],
            ["✨", "200,000 Golden Powder", "potential"],
        ],
        notes: "This pack is the strongest complimentary pack that works great for established accounts that plan to progress in other aspects (mainly potential). Hence its ranking goes down for new/f2p players, who usually want to focus more on 5-star character tickets."
  },
  {
        id: "summer-bikini-2",
        name: "Summer Bikini Pack 2",
        category: "monthly",
        priceADC: 2800,
        f2pTier: "OP",
        p2wTier: "OP",
        purchaseLimit: 1,
        contents: [
            ["💎", "20,000 Diamonds", "weaponArmor"],
            ["🔑", "200 Silver Key", "character"],
            ["🔑", "200 Golden Key", "stones"],
            ["🗝️", "50 Amber Key", "weaponArmor"],
            ["☀️", "10,000 Token of the Sun", "weaponArmor"],
            ["📦", "10x Elgard's Treasure Chest", "weaponArmor"]
        ],
        notes: "This pack is the strongest pack period and if you want to spend a bit more on the game, this should be your very first pickup each month. It will push F2P players as well as Whales greatly and has a very good mix of items to buff your account in every way. The Silver Keys can be used for F2P players to get Snowflakes that give you about 120 Tickets and 120.000 Rubies, Whales can just convert for purple souls, the Gold Keys should be converted to purple Souls for both F2P/P2W. The Amber Keys give you a nice amount of Roulette Spins and Spa Potions to both push Demon Tower and get enough Event coins for the monthly shop. The Token of the Sun can be exchanged for the Cow Set boxes to instantly get your account ready with the hardest to obtain armor set. And the Elgrad Treasure Chest can give you a few of Cains Premium Weapons as well as Nike/ Helios set that will help you complete these sets quickly."
  },
  {
        id: "sinful-kiss-1",
        name: "Sinful Kiss Pack I",
        category: "monthly",
        priceADC: 830,
        f2pTier: "S",
        p2wTier: "C",
        purchaseLimit: 1,
        contents: [
            ["🗡️", "200x 5 Star Weapon Box", "weaponArmor"],
            ["🎟️", "100x 5 Star Tickets", "character"],
            ["🔑", "30 Silver Key", "character"],
            ["⚡", "10000 Stamina", "misc"],
            ["📦", "10x Elgrad's Treasure Chest", "weaponArmor"]
        ],
        notes: "This pack used to be the best (cheap) pack to start your account with, but with the continued addition of new good packs it has fallen off of it's throne as the king of F2P packs. It's still great for initial setup with the Weapon Boxes 5 Star Tickets, Elgrad Chests and also the silver keys to either boost your Ideal Stone via purple Souls or more snowflakes"
          },
  {
        id: "sinful-kiss-2",
        name: "Sinful Kiss Pack II",
        category: "monthly",
        priceADC: 2800,
        f2pTier: "A",
        p2wTier: "A",
        purchaseLimit: 1,
        contents: [
            ["📈", "+360 Pickup Gauge", "character"],
            ["🔑", "300 Silver Key", "character"],
            ["💎", "20,000 Diamonds", "weaponArmor"],
            ["☀️", "10,000 Token of the Sun", "weaponArmor"],
            ["📦", "3x Elgrad's Treasure Chest", "weaponArmor"]
        ],
        notes: "This pack used to be the best (dolphin) pack to pick up each month to boost your account with, but with the continued addition of new good packs it has fallen off of it's throne as the king of dolphin packs. It's still great for initial setup for F2P due to the massive silver keys for snowflakes. The Diamonds, Token of the Sun, Elgrad Treasure Chests and Pickup Gauge ensured you get the new character and also progress your Cow set and other armor sets quickly, nowadays we get 2x the event coins so it has become worse and worse comparatively and mainly excels at the Key value for pure snowflake gain."
    },
  {
        id: "sweet-despair-1",
        name: "Sweet Despair Pack I",
        category: "monthly",
        priceADC: 830,
        f2pTier: "C",
        p2wTier: "S",
        purchaseLimit: 1,
        contents: [
            ["🔑", "45 Golden Key", "stones"],
            ["📈", "+120 Pickup Gauge", "character"],
            ["☀️", "3,000 Token of the Sun", "weaponArmor"],
            ["💎", "6,000 Diamonds", "weaponArmor"],
            ["📦", "1x Elgrad's Treasure Chest", "weaponArmor"]
        ],
        notes: "This pack has little value for newer players due to the lack of character progress you receive. However baby-whales will profit most from it, if they still need a few cow boxes, need to finish the other armor sets like Helios/Glory Set, it also gives a very great boost to your Ideal Stone level due to the 45 Gold Keys, which are relatively cheap in this pack. Note that this version of the pack is better value than the Pack 2 version."
  },
  {
        id: "sweet-despair-2",
        name: "Sweet Despair Pack II",
        category: "monthly",
        priceADC: 2800,
        f2pTier: "C",
        p2wTier: "S",
        purchaseLimit: 1,
        contents: [
            ["🔑", "150 Golden Key", "stones"],
            ["📈", "+400 Pickup Gauge", "character"],
            ["☀️", "10,000 Token of the Sun", "weaponArmor"],
            ["💎", "20,000 Diamonds", "weaponArmor"],
            ["📦", "3x Elgrad's Treasure Chest", "weaponArmor"]
        ],
        notes: "This pack has little value for newer players due to the lack of character progress you receive. However baby-whales will profit most from it, if they still need a few cow boxes, need to finish the other armor sets like Helios/Glory Set, it also gives a very great boost to your Ideal Stone level due to the massive 150 Gold Keys, which are relatively cheap in this pack compared to other Key value packs. Note that this version of the pack is slightly worse value than the Pack 1 version. It's very minimal, about 2%, but still worth noting if you want to min-max pack values."
  },
  {
        id: "adolph's-come-here",
        name: "Adolph's Come-Here Pack",
        category: "oneTime",
        priceADC: 1100,
        f2pTier: "A",
        p2wTier: "S",
        purchaseLimit: 1,
        contents: [
          ["🎫", "+1 Raid Entry"],
            ["💎", "5,000 Ruby", "character"],
            ["⚡", "2,000 Stamina", "misc"],
            ["👻", "25 Rare Soul", "misc"],
            ["🗝️", "100 PvP Key", "misc"],
        ],
        notes: "This is THE best long-term-value pack, allowing you to boost your resources gained from the Daily Raid be increased by 25% (due to going from 4 entries to 5 entries). The only reason to not instantly buy this pack, is that your account is required to already be strong enough to clear the Daily Raid properly to ensure you get the most amount of value from this pack. I highly recommend it to Whales and also for dolphins once they clear most of the basic raids as it helps greatly with the gold issue you will run into (all players are affected by this, yes - also whales) and ensures you also get enough resources. So if you plan to play this game long-term, feel free to invest into it."
    },
      {
        id: "ruin-of-temptation-1",
        name: "Ruin of Temptation Pack I",
        category: "monthly",
        priceADC: 830,
        f2pTier: "A",
        p2wTier: "B",
        purchaseLimit: 1,
        contents: [
            
            ["🔑", "30 Silver Key", "character"],
            ["🔑", "30 Golden Key", "stones"],
            ["📈", "+120 Pickup Gauge", "character"],
            ["☀️", "1,500 Token of the Sun", "weaponArmor"],
            ["💎", "9,000 Diamonds", "weaponArmor"],
        ],
        notes: "This pack always stuck out as the third pack of the Jouy triplets. The main issue was that while it provided good resources overall, the value was neither directed at new or P2W players so essentially the pack could not decide which route to go for. It is still a good pack overall, but the sheer amount of other options do not make it stand out - if anything buy this one over the Ruin of Temptation II as that one is slightly less value compared to its cheaper counterpart."
      },
        {
        id: "ruin-of-temptation-2",
        name: "Ruin of Temptation Pack II",
        category: "monthly",
        priceADC: 2800,
        f2pTier: "B",
        p2wTier: "B",
        purchaseLimit: 1,
        contents: [

            ["🔑", "100 Silver Key", "character"],
            ["🔑", "100 Golden Key", "stones"],
            ["📈", "+400 Pickup Gauge", "character"],
            ["☀️", "5,000 Token of the Sun", "weaponArmor"],
            ["💎", "30,000 Diamonds", "weaponArmor"],
        ],
        notes: "This pack similarly suffers from the Issues of its mini version. This pack always stuck out as the third pack of the Jouy triplets. The main issue was that while it provided good resources overall, the value was neither directed at new or P2W players so essentially the pack could not decide which route to go for. It is still a good pack overall, but the sheer amount of other options do not make it stand out - if anything buy its mini version over this one as that one holds slightly better value compared."
        },
          {
        id: "joan-of-arc's-thank-you",
        name: "Joan of Arc's Thank-You Pack",
        category: "monthly",
        priceADC: 830,
        f2pTier: "",
        p2wTier: "B",
        purchaseLimit: 5,
        contents: [
            ["💎", "24,000 Ruby", "character"],
            ["👻", "100 Rare Soul", "misc"],
            ["✨", "130,000 Golden Powder", "potential"],
           ["📑 ", "100,000,000 Transcendence Scrolls", "misc"],
        ],
        notes: "This pack should exclusively be bought to accelerate your potential gains. The T-Scrolls arent worth, not even for Whales. The Rare Souls are equal to 20 Tickets and the rubies are not amazing either. The pack looks way better than it is. If there was no Nera pack, then this pack would get a much higher rating for its Golden Powder value, but currently not worth, unless you already spend a lot."
    },
            {
        id: "summer-bikini-1",
        name: "Summer Bikini Pack 1",
        category: "monthly",
        priceADC: 830,
        f2pTier: "OP",
        p2wTier: "A",
        purchaseLimit: 1,
        contents: [
            ["🔑", "45 Golden Key", "stones"],
            ["🔑", "45 Silver Key", "character"],
            ["💎", "6,000 Diamonds", "weaponArmor"],
            ["🎟️", "100x 5 Star Tickets", "character"],
          ["🗡️", "200x 5 Star Weapon Box", "weaponArmor"],
            ["🗝️", "12 Amber Key", "weaponArmor"],
        ],
        notes: "This pack kicked the Sinful Kiss I pack from its throne as the best new-player/low spender/dolphin pack we currently have, if you don't want to invest 2800 AD-C into its more expensive version (Summer Bikini Pack 2). That way you can still ensure a massive early game boost in all kinds of gamemodes due to the versatility the pack offers beyond the actual value of it. However it falls off the further your account has progressed. For Whales it is not nearly as useful as it is for other types of players due to the relatively neutral amount of keys. The amber keys do not make up for the other resources that are not as good for them."
            },
              {
        id: "artemis-like",
        name: "Artemis' Like Pack",
        category: "monthly",
        priceADC: 2500,
        f2pTier: "D",
        p2wTier: "A",
        purchaseLimit: 10,
        contents: [
            ["📈", "+120 Pickup Gauge", "character"],
            ["🔑", "130 Silver Key", "character"],
            ["🔑", "130 Golden Key", "stones"],
],
        notes: "This pack is exclusively for Whales that need a lot of Keys beyond what we already receive from all of the other packs to buff their Ideal Stone even further. This pack can be bought up to 10 times, which makes it very expensive yet strong, if your goal is to get maxxed as soon as possible without regards to money. In general, you should always buy other packs first and unless you spend a crazy amount on this game, you barely if ever need to grab this pack on top, which tanks its rating very much. New players and dolphins should not buy this pack."
              },
                {
        id: "airi's-haaah",
        name: "Airi's Haaah Pack ",
        category: "monthly",
        priceADC: 2800,
        f2pTier: "D",
        p2wTier: "A",
        purchaseLimit: 10,
        contents: [
            ["🗝️", "50 Amber Key", "weaponArmor"],
            ["💎", "54,000 Ruby", "character"],
            ["💎", "30,000 Diamonds", "weaponArmor"],
        ],
        notes: "This pack is a very hard to rate one. As you can see it only contains 3 resources and after buying the Summer Bikini pack 2 there is only really one pack that provides you with massive amber keys and it is this one. So it technically is the best and only pack that really provides Amber Keys, if that is all you care about. Due to that, the pack receives a relatively high score for Whales, while I never recommend a new player/dolphin to buy this as they do not get enough to actually progress their account."
                },
                  {
        id: "themis-guardian",
        name: "Themis' Guardian Pack",
        category: "monthly",
        priceADC: 260,
        f2pTier: "D",
        p2wTier: "A",
        purchaseLimit: 3,
        contents: [
            ["💎", "1,500 Diamonds", "weaponArmor"],
            ["✨", "50,000 Golden Powder", "potential"],
            ["📑 ", "100,000,000 Transcendence Scrolls", "misc"],
            ["🔮", "8,000 Souls", "stones"],
        ],
        notes: "The Themis Guardian Pack is a massively underrated and cheap pack that essentially acts as another limited pack with slightly higher price, but gives very considerable Golden Powder and Souls to progress Stones and Potential, which of course, is better for Whales and established players rather than it is for new players. I think the main selling point is that it is affordable and is nice to grab when you have leftover AD-C."
    },
                    {
        id: "harus-yummy-cake",
        name: "Haru’s Yummy Cake Pack",
        category: "monthly",
        priceADC: 830,
        f2pTier: "D",
        p2wTier: "A",
        purchaseLimit: 3,
        contents: [
            ["💎", "12,000 Ruby", "character"],
            ["🔑", "30 Silver Key", "character"],
            ["🔑", "30 Golden Key", "stones"],
            ["✨", "150,000 Golden Powder", "potential"],
        ],
        notes: "The Haru's Yummy Cake Pack is another underrated pack that essentially acts as another limited pack that is more expensive than the Themis Guardian Pack. It gives very considerable Golden Powder and Souls from the Keys gotten from it to progress Stones and Potential, which of course, is better for Whales and established players rather than it is for new players. It will help you accelerate these two important parts of the game, if you decide to also spend here. Keep in mind it is not a first pack to be buying, but rather a complimentary pack alongside the other better packs, ranked higher on the tierlist."
                    }


];

const PACK_CATEGORY_LABELS = {
    limited: "Limited",
    oneTime: "One-Time",
    monthly: "Monthly"
};

const PACK_GUIDE_WEIGHTS = {
    f2p: {
        character: 2.0,
        weaponArmor: 1.5,
        potential: 1.0,
        stones: 1.0,
        misc: 0.5
    },
    p2w: {
        stones: 2.0,
        potential: 2.0,
        character: 0.9,
        weaponArmor: 0.8,
        misc: 0.5
    }
};
