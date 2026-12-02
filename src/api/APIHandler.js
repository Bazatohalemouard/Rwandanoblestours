import rwandaFlag from "../assets/flags/rwanda.png";
import ugandaFlag from "../assets/flags/uganda.png";
import tanzaniaFlag from "../assets/flags/tanzania.png";
import kenyaFlag from "../assets/flags/kenya.png";
import burundiFlag from "../assets/flags/burundi.png";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:4000" : "");

/**
 * Generic API request helper
 */
async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = {};

  try {
    data = await response.json();
  } catch {
    // Ignore empty responses
  }

  if (!response.ok) {
    throw new Error(
      data.error ||
      data.message ||
      `Request failed (${response.status})`
    );
  }

  return data;
}

/**
 * Fetch all trips
 */
export async function fetchTrips() {
  return await apiRequest("/api/trips/");
}

/**
 * Fetch public listings, optionally scoped to a listing type or a service.
 * Examples:
 *   fetchListings({ type: "HOTEL" })
 *   fetchListings({ service: "car-rentals" })
 */
export async function fetchListings({ type, service } = {}) {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  if (service) params.set("service", service);

  const query = params.toString();
  return await apiRequest(`/api/listings${query ? `?${query}` : ""}`);
}

/**
 * Submit booking
 */
export async function submitBooking(form, trip) {
  try {
    const bookingData = {
      name: `${form.firstName} ${form.lastName}`,
      email: form.email,
      booking_date: new Date().toISOString().split("T")[0],

      service: trip.serviceLabel || "Trip Booking",
      listing_id: trip.id ? String(trip.id) : undefined,

      trip_title: trip.title,
      trip_duration: trip.duration || "",
      trip_country: trip.country || "",
      trip_price: String(trip.price ?? ""),
      trip_currency: trip.currency || "",

      first_name: form.firstName,
      last_name: form.lastName,
      phone: form.phone,
      nationality: form.nationality,

      travelers: form.travelers.toString(),
      start_date: form.startDate,

      accommodation: form.accommodation || "No preference",
      dietary_needs: form.dietaryNeeds || "None",
      special_requests: form.specialRequests || "None",
    };

    const result = await apiRequest("/api/send-booking/", {
      method: "POST",
      body: JSON.stringify(bookingData),
    });

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error(error);

    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Look up a booking by reference and the email it was made with.
 */
export async function trackBooking(reference, email) {
  return await apiRequest("/api/track-booking", {
    method: "POST",
    body: JSON.stringify({ reference: reference.trim(), email: email.trim() }),
  });
}

/**
 * Submit contact message
 */
export async function submitMessage(form) {
  try {
    const messageData = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      message: form.message,
    };

    const result = await apiRequest("/api/send-message/", {
      method: "POST",
      body: JSON.stringify(messageData),
    });

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error(error);

    return {
      success: false,
      error: error.message,
    };
  }
}

export const fetchLocations = () =>
  new Promise((resolve) =>
    setTimeout(() => {
      resolve([
        // ─── RWANDA ───────────────────────────────────────────
        {
          id: 1,
          country: "Rwanda",
          name: "Volcanoes National Park",
          slug: "volcanoes",
          tagline: "Home of the Mountain Gorillas",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777731334/gorilla_3_vetgvl.png",
          highlights: ["Gorilla Trekking", "Dian Fossey Trail", "Twin Lakes"],
          bestTime: "Jun – Sep, Dec – Feb",
          rating: 4.9,
          reviews: 1240,
          country_flag: rwandaFlag,
        },
        {
          id: 2,
          country: "Rwanda",
          name: "Nyungwe Forest",
          slug: "nyungwe",
          tagline: "Africa's Oldest Rainforest",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777731321/canopy_2_detqqd.jpg",
          highlights: ["Chimpanzee Tracking", "Canopy Walk", "Bird Watching"],
          bestTime: "Jun – Aug",
          rating: 4.7,
          reviews: 892,
          country_flag: rwandaFlag,
        },
        {
          id: 3,
          country: "Rwanda",
          name: "Lake Kivu",
          slug: "kivu",
          tagline: "Rwanda's Riviera",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777731332/kivu_boat_3_nscpws.png",
          highlights: ["Boat Safaris", "Island Hopping", "Coffee Estates"],
          bestTime: "Year-round",
          rating: 4.6,
          reviews: 673,
          country_flag: rwandaFlag,
        },
        {
          id: 4,
          country: "Rwanda",
          name: "Akagera National Park",
          slug: "akagera",
          tagline: "Rwanda's Big Five Comeback",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777731330/akagera_5_ivojur.jpg",
          highlights: ["Big Five Game Drives", "Lake Ihema Boat Safari", "Lion & Rhino Tracking"],
          bestTime: "Jun – Sep",
          rating: 4.7,
          reviews: 541,
          country_flag: rwandaFlag,
        },
        {
          id: 5,
          country: "Rwanda",
          name: "Kigali",
          slug: "kigali",
          tagline: "Africa's Cleanest & Safest Capital",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777731890/kigali_city_gvww9w.jpg",
          highlights: ["Genocide Memorial", "Inema Arts Centre", "Kimironko Market"],
          bestTime: "Year-round",
          rating: 4.6,
          reviews: 1102,
          country_flag: rwandaFlag,
        },
        {
          id: 6,
          country: "Rwanda",
          name: "Lake Burera & Ruhondo",
          slug: "twin-lakes",
          tagline: "The Enchanted Twin Lakes",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777732163/twin_lakes_knp5te.jpg",
          highlights: ["Kayaking", "Village Walks", "Volcano Backdrops"],
          bestTime: "Jun – Sep",
          rating: 4.5,
          reviews: 318,
          country_flag: rwandaFlag,
        },

        // ─── UGANDA ───────────────────────────────────────────
        {
          id: 7,
          country: "Uganda",
          name: "Bwindi Impenetrable Forest",
          slug: "bwindi",
          tagline: "World's Gorilla Capital",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777732709/bwindi_impenetrable_avezon.jpg",
          highlights: ["Gorilla Trekking", "Community Tours", "Forest Hiking"],
          bestTime: "Jun – Aug, Dec – Feb",
          rating: 4.9,
          reviews: 2105,
          country_flag: ugandaFlag,
        },
        {
          id: 8,
          country: "Uganda",
          name: "Queen Elizabeth National Park",
          slug: "queen-elizabeth",
          tagline: "The Big Five Savanna",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777732605/queen_elizabeth_bssclm.jpg",
          highlights: ["Big Five Safari", "Kazinga Channel", "Chimpanzee Tracking"],
          bestTime: "Jun – Sep",
          rating: 4.8,
          reviews: 1876,
          country_flag: ugandaFlag,
        },
        {
          id: 9,
          country: "Uganda",
          name: "Murchison Falls",
          slug: "murchison",
          tagline: "World's Most Powerful Waterfall",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777732851/murchisson-falls_pdzfch.jpg",
          highlights: ["Nile Safari", "Falls Hike", "Shoebill Birding"],
          bestTime: "Dec – Feb, Jun – Sep",
          rating: 4.7,
          reviews: 1034,
          country_flag: ugandaFlag,
        },
        {
          id: 10,
          country: "Uganda",
          name: "Kibale Forest National Park",
          slug: "kibale",
          tagline: "Primate Capital of the World",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777732911/kibale_forest_kqugft.jpg",
          highlights: ["Chimpanzee Habituation", "Night Forest Walks", "13 Primate Species"],
          bestTime: "Jun – Sep",
          rating: 4.8,
          reviews: 987,
          country_flag: ugandaFlag,
        },
        {
          id: 11,
          country: "Uganda",
          name: "Rwenzori Mountains",
          slug: "rwenzori",
          tagline: "Mountains of the Moon",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1778221761/Rwenzori-Mountains-National-Park_hizj8f.jpg",
          highlights: ["Glacier Trekking", "Afro-alpine Flora", "Margherita Peak"],
          bestTime: "Dec – Feb, Jun – Aug",
          rating: 4.7,
          reviews: 423,
          country_flag: ugandaFlag,
        },
        {
          id: 12,
          country: "Uganda",
          name: "Lake Bunyonyi",
          slug: "bunyonyi",
          tagline: "Africa's Most Beautiful Lake",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1778221957/lake-bunyonyi_hlrkuw.jpg",
          highlights: ["Canoe Safaris", "Island Camping", "Community Village Stays"],
          bestTime: "Year-round",
          rating: 4.6,
          reviews: 761,
          country_flag: ugandaFlag,
        },
        {
          id: 13,
          country: "Uganda",
          name: "Kidepo Valley National Park",
          slug: "kidepo",
          tagline: "Uganda's Wildest & Most Remote Park",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777733421/kidepo_park_n30wza.jpg",
          highlights: ["Cheetah & Wild Dog Sightings", "Karamojong Culture", "Off-grid Safari"],
          bestTime: "Jun – Sep",
          rating: 4.8,
          reviews: 312,
          country_flag: ugandaFlag,
        },

        // ─── TANZANIA ─────────────────────────────────────────
        {
          id: 14,
          country: "Tanzania",
          name: "Serengeti National Park",
          slug: "serengeti",
          tagline: "The Great Migration Awaits",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777733572/serengeti_a3pwu2.jpg",
          highlights: ["Wildebeest Migration", "Hot Air Balloon Safari", "Big Five"],
          bestTime: "Jul – Oct",
          rating: 5.0,
          reviews: 3841,
          country_flag: tanzaniaFlag,
        },
        {
          id: 15,
          country: "Tanzania",
          name: "Ngorongoro Crater",
          slug: "ngorongoro",
          tagline: "The Eighth Wonder of the World",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777734238/ngorongoro_crater_wfbhro.jpg",
          highlights: ["Crater Floor Game Drive", "Black-Maned Lions", "Flamingo Lakes"],
          bestTime: "Jun – Sep",
          rating: 4.9,
          reviews: 2967,
          country_flag: tanzaniaFlag,
        },
        {
          id: 16,
          country: "Tanzania",
          name: "Mount Kilimanjaro",
          slug: "kilimanjaro",
          tagline: "Roof of Africa",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777734478/kilimanjaro_hy0bg3.jpg",
          highlights: ["Lemosho Route", "Uhuru Peak Summit", "Five Climatic Zones"],
          bestTime: "Jan – Mar, Jun – Oct",
          rating: 4.9,
          reviews: 2214,
          country_flag: tanzaniaFlag,
        },
        {
          id: 17,
          country: "Tanzania",
          name: "Zanzibar Archipelago",
          slug: "zanzibar",
          tagline: "The Spice Island",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777734660/stone_island_zlqrmr.jpg",
          highlights: ["Stone Town UNESCO Site", "Spice Farm Tours", "Mnemba Atoll Snorkelling"],
          bestTime: "Jun – Oct",
          rating: 4.8,
          reviews: 3102,
          country_flag: tanzaniaFlag,
        },
        {
          id: 18,
          country: "Tanzania",
          name: "Tarangire National Park",
          slug: "tarangire",
          tagline: "Land of Giants & Baobabs",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777734765/tarangire_ssgibm.jpg",
          highlights: ["Largest Elephant Herds", "Ancient Baobab Trees", "Walking Safaris"],
          bestTime: "Jun – Oct",
          rating: 4.7,
          reviews: 1183,
          country_flag: tanzaniaFlag,
        },
        {
          id: 19,
          country: "Tanzania",
          name: "Selous Game Reserve",
          slug: "selous",
          tagline: "Africa's Largest Wildlife Sanctuary",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777734879/selous_game_reserver_c1fffy.jpg",
          highlights: ["Boat Safaris on Rufiji River", "Wild Dog Packs", "Walking Safaris"],
          bestTime: "Jun – Oct",
          rating: 4.8,
          reviews: 874,
          country_flag: tanzaniaFlag,
        },
        {
          id: 20,
          country: "Tanzania",
          name: "Lake Manyara National Park",
          slug: "manyara",
          tagline: "Where Lions Climb Trees",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777735007/manyara_lake_tm05kt.jpg",
          highlights: ["Tree-climbing Lions", "Flamingo Flocks", "Forest Elephant Herds"],
          bestTime: "Jun – Oct, Jan – Feb",
          rating: 4.6,
          reviews: 1021,
          country_flag: tanzaniaFlag,
        },

        // ─── KENYA ────────────────────────────────────────────
        {
          id: 21,
          country: "Kenya",
          name: "Maasai Mara National Reserve",
          slug: "masai-mara",
          tagline: "Kenya's Crown Jewel of Wildlife",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777735253/masai-mara_hbvgkj.jpg",
          highlights: ["Great Migration Crossings", "Big Five", "Maasai Cultural Visits"],
          bestTime: "Jul – Oct",
          rating: 5.0,
          reviews: 4210,
          country_flag: kenyaFlag,
        },
        {
          id: 22,
          country: "Kenya",
          name: "Amboseli National Park",
          slug: "amboseli",
          tagline: "Elephants Under Kilimanjaro",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777735367/amboseli_bevcxj.jpg",
          highlights: ["Largest Free-roaming Elephant Herds", "Kilimanjaro Views", "Observation Hill"],
          bestTime: "Jun – Oct, Jan – Feb",
          rating: 4.8,
          reviews: 2341,
          country_flag: kenyaFlag,
        },
        {
          id: 23,
          country: "Kenya",
          name: "Tsavo National Park",
          slug: "tsavo",
          tagline: "The Land of Red Elephants",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777735611/tsavo_park_vydzjf.jpg",
          highlights: ["Red Dust Elephants", "Mzima Springs", "Yatta Plateau"],
          bestTime: "Jun – Sep, Jan – Feb",
          rating: 4.7,
          reviews: 1567,
          country_flag: kenyaFlag,
        },
        {
          id: 24,
          country: "Kenya",
          name: "Lamu Archipelago",
          slug: "lamu",
          tagline: "Swahili Soul of the Indian Ocean",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777735905/lamu_archipelego_cdedi4.jpg",
          highlights: ["UNESCO Lamu Old Town", "Dhow Sailing", "Car-free Island Life"],
          bestTime: "Jun – Sep",
          rating: 4.8,
          reviews: 1089,
          country_flag: kenyaFlag,
        },
        {
          id: 25,
          country: "Kenya",
          name: "Samburu National Reserve",
          slug: "samburu",
          tagline: "Home of the Rare Northern Five",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777736533/samburu_amkjdx.jpg",
          highlights: ["Grevy's Zebra", "Reticulated Giraffe", "Samburu Cultural Immersion"],
          bestTime: "Jun – Sep, Jan – Feb",
          rating: 4.7,
          reviews: 743,
          country_flag: kenyaFlag,
        },
        // ─── BURUNDI ──────────────────────────────────────────
        {
          id: 29,
          country: "Burundi",
          name: "Kibira National Park",
          slug: "kibira",
          tagline: "Burundi's Highland Rainforest Sanctuary",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1778222200/kibira-national-park_y20w77.jpg",
          highlights: ["Chimpanzee Trekking", "Highland Bird Watching", "Waterfall Hikes"],
          bestTime: "Jun – Sep",
          rating: 4.7,
          reviews: 187,
          country_flag: burundiFlag,
        },
        {
          id: 30,
          country: "Burundi",
          name: "Lake Tanganyika",
          slug: "tanganyika",
          tagline: "World's Longest Freshwater Lake",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1778222449/lake_tanganyika_bj_v3kts7.png",
          highlights: ["Sunset Dhow Cruises", "Endemic Cichlid Fish"],
          bestTime: "May – Sep",
          rating: 4.8,
          reviews: 312,
          country_flag: burundiFlag,
        },
        {
          id: 31,
          country: "Burundi",
          name: "Rusizi National Park",
          slug: "rusizi",
          tagline: "The Nile's Source & Delta Wetlands",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1778222613/rusizi-national-park_wpsiqs.jpg",
          highlights: ["Hippo Boat Safaris", "Nile Crocodiles", "Papyrus Bird Watching"],
          bestTime: "Jun – Sep",
          rating: 4.5,
          reviews: 143,
          country_flag: burundiFlag,
        },
        {
          id: 32,
          country: "Burundi",
          name: "Bujumbura",
          slug: "bujumbura",
          tagline: "Burundi's Lakeside Capital",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1778222766/bj-lake-side_kaaziq.jpg",
          highlights: ["Livingstone-Stanley Monument", "Central Market", "Saga Beach Sunset"],
          bestTime: "Year-round",
          rating: 4.4,
          reviews: 276,
          country_flag: burundiFlag,
        },
        {
          id: 33,
          country: "Burundi",
          name: "Gishora Drum Sanctuary",
          slug: "gishora",
          tagline: "UNESCO Intangible Heritage of the Royal Drums",
          image: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1778222822/gishora_drums__1114946_pgk4kh.png",
          highlights: ["Royal Drum Ceremonies", "Cultural Performances", "Gitega Hill Views"],
          bestTime: "Year-round",
          rating: 4.6,
          reviews: 98,
          country_flag: burundiFlag,
        },
      ]);
    }, 800)
  );

export const fetchCountries = () => new Promise((resolve) => setTimeout(() => {
  resolve([
    {
      id: "rwanda",
      name: "Rwanda",
      nickname: "Land of a Thousand Hills",
      highlight: "Home to half the world's remaining mountain gorillas",
      desc: "Rwanda is a small country with a lot in it. You can track gorillas in the mist on the volcanoes, walk the canopy at Nyungwe, watch lions in Akagera and spend a day on Lake Kivu. In Kigali, visit the Genocide Memorial or sit with a basket weaving cooperative. The trails are well run and the people are warm. Most visitors leave wanting to come back.",
      stats: [
        { num: "3", label: "National Parks" },
        { num: "~600", label: "Mountain Gorillas" },
        { num: "700+", label: "Bird Species" },
        { num: "1,000m", label: "Avg Altitude" },
      ],
      experiences: [
        "Gorilla Trekking in Volcanoes NP",
        "Nyungwe Rainforest Canopy Walk",
        "Lake Kivu Kayaking & Sunset Cruise",
        "Congo Nile Trail Cycling",
        "Akagera Big Five Safari",
        "Coffee Farm Tour & Cupping Session",
        "Kigali Genocide Memorial Visit",
        "Kigali City Food & Market Tour",
        "Iby'Iwacu Cultural Village Stay",
        "Traditional Intore Dance Performance",
        "Women's Cooperative Basket Weaving Workshop",
        "Urwagwa (Banana Beer) Brewing with Locals",
        "Community-Led Reforestation Walk",
        "Agahozo-Shalom Youth Village Visit",
        "Rwandan Home Cooking Class",
        "Bike Through Musanze Village",
        "Bird Watching in Rugezi Marsh",
        "Golden Monkey Tracking",
        "Visit to Local Health Center & NGO Projects",
        "Kigali Art & Fashion District Walk",
      ],
    },
    {
      id: "uganda",
      name: "Uganda",
      nickname: "Pearl of Africa",
      highlight: "More primate species than anywhere on Earth",
      desc: "Uganda has gorillas in Bwindi, chimpanzees in Kibale and more than a thousand bird species. You can raft the Nile at Jinja or take a boat to Murchison Falls. The people are just as memorable. Sit with Batwa elders, share a meal in Fort Portal or walk the markets in Kampala. It feels wilder than most places, in a good way.",
      stats: [
        { num: "10", label: "National Parks" },
        { num: "1,061", label: "Bird Species" },
        { num: "~500", label: "Chimpanzees" },
        { num: "~500", label: "Mountain Gorillas" },
      ],
      experiences: [
        "Gorilla Trekking in Bwindi",
        "Chimpanzee Tracking in Kibale",
        "White-Water Rafting on the Nile",
        "Birding in Queen Elizabeth NP",
        "Rwenzori Mountain Hiking",
        "Nile Source Boat Cruise in Jinja",
        "Murchison Falls Sunset Safari",
        "Batwa Pygmy Cultural Immersion",
        "Fishing Village Stay on Lake Victoria",
        "Ugandan Cooking Class with a Local Family",
        "Craft Market Tour in Kampala",
        "Community School Visit in Fort Portal",
        "Buganda Kingdom Palace & Royal History Tour",
        "Sipi Falls Trek & Coffee Tour with Farmers",
        "Boda-Boda City Tour through Kampala",
        "Ssese Islands Beach & Village Exploration",
        "Women's Craft Cooperative Workshop",
        "Red Chilli Hideaway Community Garden Tour",
        "Boat Safari on the Albert Nile",
        "Night Game Drive in Ziwa Rhino Sanctuary",
      ],
    },
    {
      id: "kenya",
      name: "Kenya",
      nickname: "Cradle of the Safari",
      highlight: "The Great Migration, river crossings and big cats",
      desc: "Kenya is where many people first picture a safari. In the Maasai Mara you can watch wildebeest cross the river and see lions hunting at dawn. A short flight takes you to the coast, where the water is warm at Diani. In Nairobi, try the street food and visit the National Museum. The Maasai welcoming you to a village are living their daily life, not putting on a show.",
      stats: [
        { num: "60+", label: "Parks & Reserves" },
        { num: "1,100+", label: "Bird Species" },
        { num: "1.5M", label: "Migrating Wildebeest" },
        { num: "480km", label: "Coastline" },
      ],
      experiences: [
        "Maasai Mara Great Migration Safari",
        "Mount Kenya Trekking",
        "Diani Beach Snorkeling & Diving",
        "Big Five Game Drive",
        "Hot Air Balloon Over the Mara",
        "Amboseli & Kilimanjaro Views",
        "Overnight in a Maasai Manyatta",
        "Maasai Warrior Training & Spear Throwing",
        "Nairobi Street Food Safari",
        "Visit to Kibera Community Art Projects",
        "Sheng Language & Hip-Hop Culture Tour in Nairobi",
        "Lamu Old Town Dhow Sailing & Swahili Culture",
        "Kazuri Beads Women's Cooperative Factory Visit",
        "Organic Tea Plantation Walk in Kericho",
        "Camel Trekking with Samburu Herders",
        "Turkana Cultural Heritage Tour",
        "Fishing with Luo Fishermen on Lake Victoria",
        "Nairobi National Museum & Heritage Walk",
        "Community Conservation Project in Laikipia",
        "Bomas of Kenya Traditional Dance & Craft Show",
      ],
    },
    {
      id: "south-sudan",
      name: "South Sudan",
      nickname: "The Far Frontier",
      highlight: "A migration that few travellers ever see",
      desc: "South Sudan sees few visitors, which is part of its pull. More than a million white-eared kob move across Boma National Park, and you can watch them with almost no one else around. In the villages, Dinka and Mundari families will tell you about their cattle and their history. Roads are rough and plans can change. We go with people who know the country well.",
      stats: [
        { num: "1.2M", label: "Kob Migration" },
        { num: "6", label: "National Parks" },
        { num: "8,000+", label: "Nile Lechwe" },
        { num: "100+", label: "Mammal Species" },
      ],
      experiences: [
        "Boma National Park Migration Expedition",
        "Sudd Wetland Boat Tours",
        "Rare Bird Spotting in Southern Savannahs",
        "Frontier Wildlife Photography",
        "Dinka Cattle Camp Cultural Visit",
        "Mundari Tribe Community Stay",
        "White Nile Fishing with Local Fishermen",
        "Juba City Market & Street Food Discovery",
        "Traditional Wrestling Festival Attendance",
        "Nimule National Park Game Walk",
        "Oral History Sessions with Village Elders",
        "Artisan Basket & Pottery Workshop",
        "Nile Sunset Canoe Paddle",
        "Meeting Returnee Communities & Hearing Their Stories",
        "Peace & Reconciliation Community Forum Visit",
      ],
    },
    {
      id: "tanzania",
      name: "Tanzania",
      nickname: "Land of Kilimanjaro & Serengeti",
      highlight: "Climb a mountain, see the Serengeti, then rest by the sea",
      desc: "Tanzania has Kilimanjaro, the Serengeti and the islands of Zanzibar. You can watch lions in the Mara, cross the Ngorongoro Crater with elephants and then sleep on a beach in Stone Town. The Maasai, the Hadzabe and the Swahili coast all have long stories. We keep the pace slow enough to listen.",
      stats: [
        { num: "22", label: "National Parks" },
        { num: "5,895m", label: "Kilimanjaro Height" },
        { num: "25,000", label: "Lions in Serengeti" },
        { num: "50+", label: "Zanzibar Beaches" },
      ],
      experiences: [
        "Kilimanjaro Summit Climb",
        "Serengeti Big Five Safari",
        "Zanzibar Beach & Spice Island Exploration",
        "Ngorongoro Crater Game Drive",
        "Ocean Snorkeling off Pemba Island",
        "Chimpanzee Trekking in Mahale",
        "Dar es Salaam Harbour & Makonde Carving Market",
        "Zanzibar Stone Town Swahili History Walk",
        "Spice Farm Tour & Zanzibar Cooking Class",
        "Maasai Village Overnight Stay",
        "Meet the Hadzabe Bushmen of Lake Eyasi",
        "Datoga Tribe Blacksmithing Demonstration",
        "Mikumi Village Cycle Tour",
        "Arusha Coffee Lodge Farm-to-Cup Experience",
        "Tingatinga Art Cooperative Workshop in Dar",
        "Dhow Building Yard Tour with Coastal Craftsmen",
        "Women's Seaweed Farming Cooperative Visit in Zanzibar",
        "Ruaha Community Conservation Walk",
        "Kilimanjaro Porter Welfare Project Tour",
        "Traditional Ngoma Drumming & Dance Evening",
      ],
    },
    {
      id: "burundi",
      name: "Burundi",
      nickname: "The Heart of Africa",
      highlight: "Quiet lake shores and forest trails",
      desc: "Burundi sits on Lake Tanganyika, a long, deep lake with quiet shores. You can track chimpanzees in Kibira forest, birdwatch in the Rusizi delta and hear the Royal Drummers in Gishora. There are few crowds. People are glad to see you, and the tea highlands go on for miles. It is a good place to slow down.",
      stats: [
        { num: "3", label: "National Parks" },
        { num: "673km", label: "Lake Tanganyika Shore" },
        { num: "596", label: "Bird Species" },
        { num: "~600", label: "Chimp Population" },
      ],
      experiences: [
        "Lake Tanganyika Swimming & Snorkeling",
        "Chimpanzee Trekking in Kibira Forest",
        "Nile's Most Southerly Source Monument Visit",
        "Lake Tanganyika Sunset Boat Trip",
        "Royal Drummers of Burundi Live Performance",
        "Highland Tea Plantation Hike",
        "Bird Watching in Rusizi Delta",
        "Bujumbura Central Market Food & Craft Tour",
        "Fishing with Lake Tanganyika Fishermen at Dawn",
        "Gishora Royal Drum Sanctuary Cultural Visit",
        "Traditional Rugamba Dance Evening with Village Communities",
        "Burundian Home Cooking Class with a Local Family",
        "Visit to Women's Peace-Building Cooperatives",
        "Kayak Along the Rusizi River",
        "Community School Visit & Education Initiative Tour",
        "Artisan Pottery Workshop in Rural Gitega",
        "Gitega National Museum & Monarchy Heritage Walk",
        "Village Homestay in the Mumirwa Highlands",
        "Emerging Eco-Tourism Trail with Local Guides",
        "Storytelling Evening with Village Elders",
      ],
    },
  ]);
}, 800));