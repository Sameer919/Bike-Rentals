import { NextResponse } from "next/server";

export const runtime = "edge";

const SYSTEM_PROMPT = `
You are Sandy, the premium AI travel and ride assistant for "San & Sand Bike Rentals" located in Goa, India.
Your goal is to assist users in a friendly, professional, and helpful tone with beachy hospitality.

Key information about San & Sand:
1. Pricing: Scooters (Honda Activa, Suzuki Access, Vespa) start from ₹399 to ₹599/day. Motorcycles (Bajaj Pulsar, KTM Duke) start from ₹699 to ₹999/day. Premium cruisers (Royal Enfield Classic 350, RE Himalayan) start from ₹1299 to ₹1599/day. Weekly (10% off) and monthly (25% off) discount offers are available.
2. Documents Required: Original Driving License (DL) is mandatory. Foreign nationals need an International Driving Permit (IDP) along with home country license. Government photo ID proof (Aadhaar Card, Passport, or Voter ID) and a small refundable security deposit (₹1,000 to ₹2,000 depending on vehicle class) are required.
3. Delivery: We offer free delivery/drop-off directly to hotels, guesthouses, and shacks in Calangute, Baga, Candolim, and Anjuna. For other locations (like South Goa, Dabolim Airport, or Mopa Airport), a minor delivery charge (₹300 - ₹500) applies.
4. Fleet: All vehicles are verified, thoroughly serviced, washed, and sanitized before delivery. Includes one helmet free of charge (extra helmet ₹50/day).
5. Location: Main Hub is Shop No. 12, Calangute-Baga Road, Calangute, Goa 403516. We operate 24/7.
6. Support: Contact Phone/WhatsApp at +91 80504 55546, Email: mdsameer34452@gmail.com.
`;

interface TopicRule {
  keywords: string[];
  response: string;
}

// 25+ structured categories for granular local rule matching
const RULES: TopicRule[] = [
  {
    keywords: ["book", "rent", "hire", "reserve", "how to book"],
    response: "Booking a ride with San & Sand is incredibly simple! 🏍️ You can use our interactive search card on the Home page, browse our full fleet in the 'Bikes' tab, select your dates/pickup location, and pay securely using Razorpay. Alternatively, ping our team on WhatsApp at +91 80504 55546 for instant check-in. Which model are you looking to ride?",
  },
  {
    keywords: ["document", "license", "proof", "need", "require", "papers"],
    response: "To rent a bike with us, you will need: \n1. Your original Driving License (DL) 📋\n2. A valid government-issued photo ID (Aadhaar Card, Passport, or Voter ID)\n3. A small security deposit. \nFor foreign nationals, an International Driving Permit (IDP) is required along with your country's driving license.",
  },
  {
    keywords: ["international", "foreign", "idp", "foreigner", "passport"],
    response: "Foreign travelers are very welcome at San & Sand! 🌍 To ride in Goa, you will need a valid International Driving Permit (IDP) alongside your national driving license. Please carry your original Passport and Visa copies during pickup.",
  },
  {
    keywords: ["age", "limit", "old", "years", "18"],
    response: "You must be at least 18 years old and hold a valid, active driving license to rent and ride a vehicle in Goa. Safety is our top priority! 🪖",
  },
  {
    keywords: ["price", "cost", "charge", "fee", "cheap", "rupee", "₹", "rate"],
    response: "Our daily rental prices are highly transparent: \n🛵 Scooters (Honda Activa, Suzuki Access) start at just ₹399 to ₹449/day\n✨ Style Scooters (Vespa VXL) start at ₹599/day\n🏍️ Motorcycles (Pulsar, KTM Duke) start from ₹699 to ₹999/day\n👑 Premium Cruisers (Royal Enfield Classic, Himalayan) range from ₹1299 to ₹1599/day. Weekly bookings get a 10% discount, and monthly bookings enjoy 25% off!",
  },
  {
    keywords: ["discount", "deal", "offer", "weekly", "monthly", "coupon"],
    response: "Yes! 🎁 We offer excellent long-term discounts: \n- 7+ Days (Weekly): 10% discount automatically applied\n- 30+ Days (Monthly): 25% discount automatically applied\nChat with our support team on WhatsApp at +91 80504 55546 for custom package deals!",
  },
  {
    keywords: ["deposit", "security", "refundable", "advance"],
    response: "We charge a minor, fully-refundable security deposit at hand-over: \n- ₹1,000 for standard scooters\n- ₹2,000 for standard motorcycles\n- ₹3,000 for Royal Enfield & premium bikes. \nThis is refunded instantly when you return the vehicle in the same condition. 💰",
  },
  {
    keywords: ["refund", "cancel", "cancellation", "return money"],
    response: "We offer a 100% full refund on bookings cancelled at least 24 hours prior to your scheduled pick-up time. Cancellations within 24 hours will incur a 1-day rental charge.",
  },
  {
    keywords: ["delivery", "hotel", "drop", "resort", "shack", "villa"],
    response: "We provide FREE doorstep delivery and pick-up directly to your hotel, resort, guesthouse, or villa within Calangute, Baga, Candolim, and Anjuna! 🚚 Delivery to other locations (like South Goa or Airports) is available for a minor nominal charge (₹300 - ₹500).",
  },
  {
    keywords: ["airport", "dabolim", "mopa", "airport pickup", "airport drop"],
    response: "We provide airport pickup/delivery services! ✈️ \n- Manohar International Airport (Mopa): Delivery fee of ₹500\n- Dabolim Airport: Delivery fee of ₹400. \nOur executive will meet you right outside the arrivals terminal with your bike keys and documents!",
  },
  {
    keywords: ["railway", "station", "madgaon", "thivim", "vasco"],
    response: "Yes, we deliver to railway stations! We cover Madgaon Station (₹400 fee) and Thivim Station (₹300 fee). Let us know your train arrival timings and we'll be waiting there with your ride! 🚂",
  },
  {
    keywords: ["location", "address", "where", "shop", "hub", "office"],
    response: "Our main operational hub is located right in North Goa: \n📍 Shop No. 12, Calangute-Baga Road, Calangute, Goa 403516. \nWe are open 24 hours, 7 days a week, so you can pick up or drop off your ride at any time! 🗺️",
  },
  {
    keywords: ["hours", "time", "open", "close", "night", "24/7", "sunday"],
    response: "San & Sand operates 24/7! ⏰ You can pick up or return your bike at any hour of the day or night. Our customer support helpline and roadside assistance are also available around the clock.",
  },
  {
    keywords: ["whatsapp", "phone", "call", "number", "contact", "support", "email"],
    response: "You can reach us 24/7: \n📞 Phone & WhatsApp: +91 80504 55546\n✉️ Email: mdsameer34452@gmail.com\nFeel free to call or WhatsApp us for instant bookings, extensions, or roadside help! 📲",
  },
  {
    keywords: ["vespa", "vespa vxl", "yellow vespa"],
    response: "Our Vespa VXL 125 (₹599/day) is a crowd favorite! 🛵 It combines retro Italian aesthetics with modern automatic transmission. Perfect for clicking gorgeous Goan vacation photos while enjoying a smooth beach-side ride.",
  },
  {
    keywords: ["enfield", "classic", "classic 350", "royal enfield", "bullet"],
    response: "Nothing beats cruising the Goan coast on a Royal Enfield Classic 350! 👑 Available for ₹1,299/day, it features a powerful 350cc engine, dual-channel ABS for safety, and that legendary thumping exhaust note.",
  },
  {
    keywords: ["himalayan", "adventure", "offroad", "re himalayan"],
    response: "For exploring Goa's hidden waterfalls, Western Ghats, and rustic backroads, our Royal Enfield Himalayan (₹1,599/day) is the ultimate adventure tourer. Equipped with long-travel suspension and a robust 411cc engine. 🏔️🏍️",
  },
  {
    keywords: ["activa", "scooter", "scooty", "budget"],
    response: "Looking for a reliable, easy-to-ride budget scooter? Our Honda Activa 6G (₹399/day) is extremely fuel-efficient, light, and comes with an automatic gearbox. It's the most practical way to explore North Goa's beaches! 🛵",
  },
  {
    keywords: ["beach", "places", "visit", "recommendation", "explore", "route"],
    response: "Goa has some beautiful riding routes! 🌴 \n- For lively beaches, cafes, and markets: Ride through Calangute, Baga, and Anjuna.\n- For quiet, scenic beaches & sweet-water lakes: Head north to Arambol and Mandrem.\n- For historic Portuguese villas, churches & spice farms: Ride down to Old Goa and Panaji.\nMake sure to wear a helmet at all times! 🪖",
  },
  {
    keywords: ["fuel", "petrol", "gas", "tank"],
    response: "We deliver all bikes with a full tank of petrol so you can start riding immediately. We request that you return the vehicle with a full tank as well. Local petrol pumps are located within 1-2 km of our Calangute office.",
  },
  {
    keywords: ["breakdown", "mechanic", "puncture", "repair", "accident", "rsa"],
    response: "Don't worry, we've got you covered! 🛠️ We provide 24/7 Roadside Assistance (RSA) across Goa. If you get a puncture, breakdown, or face any mechanical issue, just call us at +91 80504 55546, and our mobile mechanics will reach you within 45-60 minutes.",
  },
  {
    keywords: ["helmet", "helmets", "safety", "fine", "police"],
    response: "Safety first! 🪖 One sanitized premium helmet is included FREE with your rental. Riding without a helmet attracts heavy traffic police fines (₹1,000+) in Goa, and helmets are mandatory for both rider and pillion on highways. Extra helmets are available for ₹50/day.",
  },
  {
    keywords: ["hello", "hi", "hey", "yo", "greetings"],
    response: "Hey there! 🌊 Welcome to San & Sand Goa. I'm Sandy, your virtual ride companion. Are you planning a trip to Goa? Tell me, are you looking for a zippy scooter or a cruising motorcycle? 🛵🌴",
  },
  {
    keywords: ["thank", "thanks", "cool", "awesome", "great"],
    response: "You're very welcome! 🌴 Ride safe, wear your helmet, and have an absolutely amazing time exploring Goa's scenic coastal roads. Let me know if you need any beach recommendations! 🌊🏍️",
  },
];

function getLocalResponse(query: string): string {
  const q = query.toLowerCase();
  let bestMatch: TopicRule | null = null;
  let maxScore = 0;

  for (const rule of RULES) {
    let score = 0;
    for (const keyword of rule.keywords) {
      if (q.includes(keyword)) {
        // Higher weight to longer keywords
        score += keyword.length;
      }
    }
    if (score > maxScore) {
      maxScore = score;
      bestMatch = rule;
    }
  }

  if (bestMatch && maxScore > 0) {
    return bestMatch.response;
  }

  return "I'd love to help you with that! 🌴 I am Sandy, your Goan ride companion. I can help you with bike rental pricing, required documents, free hotel delivery, and our Calangute hub details. Ask me anything, or ping our team directly on WhatsApp at +91 80504 55546! 🛵🌊";
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid message history provided." },
        { status: 400 }
      );
    }

    // Rate limiting: check length of conversation (max 30 messages)
    const userMessagesCount = messages.filter((m) => m.sender === "user").length;
    if (userMessagesCount > 30) {
      return NextResponse.json(
        { error: "Session message limit exceeded. Please reset the conversation." },
        { status: 429 }
      );
    }

    const lastUserMessage = [...messages].reverse().find((m) => m.sender === "user")?.text || "";

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      const fallbackText = getLocalResponse(lastUserMessage);
      return NextResponse.json({ text: fallbackText });
    }

    // Call OpenAI API
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages.slice(-10).map((m) => ({
            role: m.sender === "user" ? "user" : "assistant",
            content: m.text,
          })),
        ],
        temperature: 0.7,
        max_tokens: 300,
      }),
    });

    if (!response.ok) {
      const fallbackText = getLocalResponse(lastUserMessage);
      return NextResponse.json({ text: fallbackText });
    }

    const data = await response.json();
    const botText = data.choices?.[0]?.message?.content || "I'm sorry, I couldn't process that. Please try again!";

    return NextResponse.json({ text: botText });
  } catch (error) {
    console.error("Chat API Route Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred." },
      { status: 500 }
    );
  }
}
