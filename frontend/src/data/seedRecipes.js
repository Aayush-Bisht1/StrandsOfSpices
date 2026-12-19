export const SEED_RECIPES = [
  {
    recipe_id: "seed-gajar-halwa",
    title: "Dadi's Winter Gajar Ka Halwa",
    description:
      "Slow-simmered red winter carrots cooked in desi ghee, full-cream milk, crumbled khoya, and fragrant green cardamom.",
    author_username: "dadi_rasoi",
    status: "READY",
    diet: "veg",
    meal_type: "Dessert",
    aspect_ratio: "landscape",
    duration: "04:18",
    cue_count: 4,
    servings_base: 4,
    created_at: "2026-12-18T10:00:00Z",
    thumbnail_url:
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
    ingredients: [
      { qty: 1, unit: "kg", item: "red winter carrots, finely grated" },
      { qty: 3, unit: "tbsp", item: "desi ghee (clarified butter)" },
      { qty: 750, unit: "ml", item: "full-cream milk" },
      { qty: 120, unit: "g", item: "khoya (mawa), crumbled" },
      { qty: 120, unit: "g", item: "sugar (adjust to taste)" },
      { qty: 0.5, unit: "tsp", item: "freshly pounded green cardamom" },
      { qty: 2, unit: "tbsp", item: "roasted cashews & slivered almonds" },
    ],
    steps: [
      {
        step_number: 1,
        title: "Bhuno carrots in warm ghee",
        instruction:
          "Melt ghee in a heavy-bottomed kadhai over medium heat. Add grated carrots and stir steadily until they lose their raw moisture and turn glossy orange.",
        timestamp_sec: 14,
        cues_applied: [
          {
            cue_id: "gh-1",
            andaaz_phrase: "thoda sa ghee aur daal do",
            interpreted_value: "~1.5 tbsp extra desi ghee per 500 g carrots",
            visual_checkpoint:
              "Carrots appear evenly coated and glossy with zero watery sheen pooling at the pan edge.",
            confidence_note: "High confidence (94%) • Verified across 3 keyframes",
            timestamp_sec: 14,
            frame_url:
              "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=75",
          },
        ],
      },
    ],
  },
  {
    recipe_id: "seed-chicken-curry",
    title: "Desi Dhaba Chicken Curry",
    description:
      "Rich caramelized onion-tomato masala simmered with crushed whole spices and bone-in chicken until oil separates cleanly.",
    author_username: "aarav_cooks",
    status: "READY",
    diet: "non-veg",
    meal_type: "Dinner",
    aspect_ratio: "landscape",
    duration: "06:42",
    cue_count: 3,
    servings_base: 4,
    created_at: "2026-12-17T18:30:00Z",
    thumbnail_url:
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=1200&q=80",
    ingredients: [
      { qty: 750, unit: "g", item: "bone-in chicken pieces" },
      { qty: 3, unit: "medium", item: "red onions, finely chopped" },
      { qty: 2, unit: "ripe", item: "tomatoes, pureed" },
      { qty: 1.5, unit: "tbsp", item: "ginger-garlic paste" },
      { qty: 1, unit: "tsp", item: "Kashmiri red chili powder" },
      { qty: 1, unit: "tsp", item: "roasted garam masala" },
      { qty: 2, unit: "tbsp", item: "mustard oil" },
    ],
    steps: [
      {
        step_number: 1,
        title: "Deeply brown the onions",
        instruction:
          "Heat mustard oil until smoking lightly, lower flame, and sauté onions with a pinch of salt until deep golden-brown before adding ginger-garlic paste.",
        timestamp_sec: 28,
        cues_applied: [
          {
            cue_id: "cc-1",
            andaaz_phrase: "namak ek chutki, pyaaz sunehra hone tak",
            interpreted_value: "~1/4 tsp salt; fry 9–11 minutes on medium flame",
            visual_checkpoint:
              "Onions reach rich amber-brown with slightly crisp edges rather than pale translucent yellow.",
            confidence_note: "High confidence (96%) • RGB color shift tracked",
            timestamp_sec: 28,
            frame_url:
              "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=75",
          },
        ],
      },
      {
        step_number: 2,
        title: "Bhuno masala till oil splits",
        instruction:
          "Add tomato puree, chili powder, and turmeric. Cook uncovered until glossy red oil beads float along the rim before tossing in chicken.",
        timestamp_sec: 165,
        cues_applied: [
          {
            cue_id: "cc-2",
            andaaz_phrase: "masala tel chhod de",
            interpreted_value: "7–9 min high-patience bhunai on medium-low heat",
            visual_checkpoint:
              "Distinct dark-orange oil droplets separate cleanly around the bubbling masala edges.",
            confidence_note: "High confidence (93%) • Specular highlight ratio",
            timestamp_sec: 165,
            frame_url:
              "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=75",
          },
        ],
      },
    ],
  },
  {
    recipe_id: "seed-kanda-poha",
    title: "Morning Kanda Poha",
    description:
      "Light, fluffy flattened rice tossed with crackled mustard seeds, curry leaves, crunchy peanuts, and fresh lime.",
    author_username: "meera_kitchen",
    status: "READY",
    diet: "veg",
    meal_type: "Breakfast",
    aspect_ratio: "portrait",
    duration: "00:58",
    cue_count: 2,
    servings_base: 2,
    created_at: "2026-12-19T07:15:00Z",
    thumbnail_url:
      "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=900&q=80",
    ingredients: [
      { qty: 2, unit: "cups", item: "thick poha (flattened rice)" },
      { qty: 1, unit: "medium", item: "onion, diced" },
      { qty: 2, unit: "tbsp", item: "raw peanuts" },
      { qty: 0.5, unit: "tsp", item: "turmeric powder" },
      { qty: 10, unit: "leaves", item: "fresh curry leaves" },
      { qty: 1, unit: "tbsp", item: "fresh lime juice" },
    ],
    steps: [
      {
        step_number: 1,
        title: "Rinse gently & rest",
        instruction:
          "Rinse poha under running water in a colander for 20 seconds. Shake off excess water and rest 5 minutes so flakes stay distinct.",
        timestamp_sec: 8,
        cues_applied: [
          {
            cue_id: "kp-1",
            andaaz_phrase: "bas halka sa geela karo",
            interpreted_value: "18–22 sec colander rinse; do not soak in a bowl",
            visual_checkpoint:
              "Flakes bend easily between thumb and finger without turning mushy or clumping.",
            confidence_note: "High confidence (92%)",
            timestamp_sec: 8,
            frame_url:
              "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=800&q=75",
          },
        ],
      },
    ],
  },
  {
    recipe_id: "seed-anda-bhurji",
    title: "Street-Style Anda Bhurji",
    description:
      "Creamy, butter-finished spiced scrambled eggs with green chilies, chopped tomatoes, and fresh coriander.",
    author_username: "rohan_bistro",
    status: "READY",
    diet: "non-veg",
    meal_type: "Breakfast",
    aspect_ratio: "portrait",
    duration: "00:54",
    cue_count: 2,
    servings_base: 2,
    created_at: "2026-12-19T08:00:00Z",
    thumbnail_url:
      "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=80",
    ingredients: [
      { qty: 4, unit: "large", item: "eggs, lightly whisked" },
      { qty: 1.5, unit: "tbsp", item: "salted butter" },
      { qty: 1, unit: "small", item: "onion, finely chopped" },
      { qty: 1, unit: "green", item: "chili, finely minced" },
      { qty: 2, unit: "tbsp", item: "fresh coriander leaves" },
    ],
    steps: [
      {
        step_number: 1,
        title: "Pull eggs off heat early",
        instruction:
          "Fold eggs slowly on low flame with butter. Switch off the burner while the curds are still slightly glossy so carryover heat finishes them soft.",
        timestamp_sec: 22,
        cues_applied: [
          {
            cue_id: "ab-1",
            andaaz_phrase: "thoda soft hi utaar lena",
            interpreted_value: "Remove from flame 30 sec before eggs look completely dry",
            visual_checkpoint:
              "Soft glossy curds with slight sheen; zero browned rubbery edges.",
            confidence_note: "High confidence (90%)",
            timestamp_sec: 22,
            frame_url:
              "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=75",
          },
        ],
      },
    ],
  },
  {
    recipe_id: "seed-dal-makhani",
    title: "Overnight Slow-Cooked Dal Makhani",
    description:
      "Velvety whole black urad dal simmered on low heat with white butter, fresh tomato puree, and smoky kasuri methi.",
    author_username: "punjabi_hearth",
    status: "READY",
    diet: "veg",
    meal_type: "Dinner",
    aspect_ratio: "landscape",
    duration: "07:15",
    cue_count: 3,
    servings_base: 4,
    created_at: "2026-12-16T19:45:00Z",
    thumbnail_url:
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80",
    ingredients: [
      { qty: 1, unit: "cup", item: "whole black urad dal, soaked overnight" },
      { qty: 2, unit: "tbsp", item: "rajma (kidney beans)" },
      { qty: 3, unit: "tbsp", item: "unsalted white butter" },
      { qty: 1, unit: "cup", item: "fresh tomato puree" },
      { qty: 1, unit: "tsp", item: "crushed kasuri methi" },
      { qty: 2, unit: "tbsp", item: "fresh cream" },
    ],
    steps: [
      {
        step_number: 1,
        title: "Mash & simmer until glossy",
        instruction:
          "Lightly mash a ladleful of boiled dal against the pot wall so starch thickens the gravy naturally before simmering with butter.",
        timestamp_sec: 95,
        cues_applied: [
          {
            cue_id: "dm-1",
            andaaz_phrase: "dal bilkul makkhan jaisi ghul jaye",
            interpreted_value: "Simmer 35–40 min on lowest flame, stirring every 8 min",
            visual_checkpoint:
              "Gravy coats the back of a steel spoon with a rich dark-mahogany sheen.",
            confidence_note: "High confidence (95%)",
            timestamp_sec: 95,
            frame_url:
              "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=75",
          },
        ],
      },
    ],
  },
  {
    recipe_id: "seed-masala-chai",
    title: "Nani's Adrak-Elaichi Masala Chai",
    description:
      "Briskly brewed Assam tea simmered with freshly crushed ginger, green cardamom pods, and full-cream milk.",
    author_username: "chai_nani",
    status: "READY",
    diet: "veg",
    meal_type: "Breakfast",
    aspect_ratio: "portrait",
    duration: "00:49",
    cue_count: 2,
    servings_base: 2,
    created_at: "2026-12-19T06:30:00Z",
    thumbnail_url:
      "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=80",
    ingredients: [
      { qty: 1, unit: "cup", item: "water" },
      { qty: 1, unit: "cup", item: "full-cream milk" },
      { qty: 2, unit: "tsp", item: "Assam CTC tea leaves" },
      { qty: 1, unit: "inch", item: "fresh ginger, crushed" },
      { qty: 2, unit: "pods", item: "green cardamom, bruised" },
      { qty: 2, unit: "tsp", item: "sugar" },
    ],
    steps: [
      {
        step_number: 1,
        title: "Simmer to biscuit-amber color",
        instruction:
          "Boil ginger and cardamom in water first, add tea leaves, then pour in milk and bring to two gentle rolling boils.",
        timestamp_sec: 18,
        cues_applied: [
          {
            cue_id: "mc-1",
            andaaz_phrase: "kadak biscuit jaisa rang aa jaye",
            interpreted_value: "Simmer 2.5 min after adding milk on medium flame",
            visual_checkpoint:
              "Liquid deepens to warm caramel-amber with creamy micro-foam on top.",
            confidence_note: "High confidence (92%)",
            timestamp_sec: 18,
            frame_url:
              "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=800&q=75",
          },
        ],
      },
    ],
  },
  {
    recipe_id: "seed-butter-paneer",
    title: "Restaurant-Style Paneer Butter Masala",
    description:
      "Soft malai paneer cubes folded into a silky cashew-tomato gravy finished with butter and a touch of honey.",
    author_username: "swad_studio",
    status: "READY",
    diet: "veg",
    meal_type: "Lunch",
    aspect_ratio: "landscape",
    duration: "05:32",
    cue_count: 3,
    servings_base: 4,
    created_at: "2026-12-15T13:10:00Z",
    thumbnail_url:
      "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=1200&q=80",
    ingredients: [
      { qty: 300, unit: "g", item: "fresh paneer, cubed" },
      { qty: 12, unit: "whole", item: "cashews, soaked in warm water" },
      { qty: 3, unit: "ripe", item: "tomatoes, roughly chopped" },
      { qty: 2, unit: "tbsp", item: "butter" },
      { qty: 1, unit: "tsp", item: "Kashmiri red chili powder" },
      { qty: 1, unit: "tsp", item: "honey or sugar" },
    ],
    steps: [
      {
        step_number: 1,
        title: "Simmer strained gravy until silky",
        instruction:
          "Blend cooked tomatoes and cashews smooth, strain into butter, and simmer until the raw tang softens before adding paneer.",
        timestamp_sec: 120,
        cues_applied: [
          {
            cue_id: "bp-1",
            andaaz_phrase: "thodi si kasuri methi haath se ragad kar",
            interpreted_value: "~1/2 tsp dry-roasted kasuri methi crushed between palms",
            visual_checkpoint:
              "Fine aromatic leaf flakes float across the glossy orange surface.",
            confidence_note: "High confidence (93%)",
            timestamp_sec: 120,
            frame_url:
              "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=75",
          },
        ],
      },
    ],
  },
  {
    recipe_id: "seed-hyderabadi-biryani",
    title: "Kachchi Chicken Dum Biryani",
    description:
      "Layered aromatic basmati rice and saffron-infused spiced chicken slow-steamed under a sealed lid for fluffy grains.",
    author_username: "deccan_table",
    status: "READY",
    diet: "non-veg",
    meal_type: "Dinner",
    aspect_ratio: "landscape",
    duration: "08:20",
    cue_count: 4,
    servings_base: 5,
    created_at: "2026-12-14T20:00:00Z",
    thumbnail_url:
      "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80",
    ingredients: [
      { qty: 500, unit: "g", item: "long-grain basmati rice, soaked 30 min" },
      { qty: 650, unit: "g", item: "chicken marinated in curd & biryani masala" },
      { qty: 1, unit: "cup", item: "crispy fried onions (birista)" },
      { qty: 0.25, unit: "cup", item: "warm saffron milk" },
      { qty: 2, unit: "tbsp", item: "desi ghee" },
      { qty: 0.5, unit: "cup", item: "fresh mint & coriander leaves" },
    ],
    steps: [
      {
        step_number: 1,
        title: "Parboil rice to 70% doneness",
        instruction:
          "Cook soaked basmati in well-salted boiling water with whole spices until the grain bends yet snaps gently at the core.",
        timestamp_sec: 145,
        cues_applied: [
          {
            cue_id: "hb-1",
            andaaz_phrase: "chawal ek kani reh jaye",
            interpreted_value: "Drain at 5.5–6 min when outer layer is soft and core is firm",
            visual_checkpoint:
              "Pressed grain breaks cleanly into 2–3 tiny pieces instead of mashing.",
            confidence_note: "High confidence (95%)",
            timestamp_sec: 145,
            frame_url:
              "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=75",
          },
        ],
      },
    ],
  },
];