export interface Bike {
  id: string;
  name: string;
  category: "scooter" | "motorcycle" | "premium";
  price: number;
  originalPrice?: number;
  mileage: string;
  seating: number;
  rating: number;
  reviewCount: number;
  image: string;
  images: string[];
  engine: string;
  fuelType: string;
  transmission: string;
  weight: string;
  available: boolean;
  description: string;
  features: string[];
}

export const bikes: Bike[] = [
  {
    id: "honda-activa-6g",
    name: "Honda Activa 6G",
    category: "scooter",
    price: 399,
    originalPrice: 499,
    mileage: "50 km/l",
    seating: 2,
    rating: 4.8,
    reviewCount: 234,
    image: "/images/bikes/activa.png",
    images: ["/images/bikes/activa.png"],
    engine: "109.51 cc",
    fuelType: "Petrol",
    transmission: "Automatic",
    weight: "107 kg",
    available: true,
    description:
      "The Honda Activa 6G is the most popular and reliable scooter for exploring Goa. Perfect for beach rides and city commutes with excellent fuel efficiency.",
    features: [
      "LED Headlamp",
      "External Fuel Lid",
      "USB Charging",
      "Combi Brake System",
      "Under-seat Storage",
    ],
  },
  {
    id: "royal-enfield-classic-350",
    name: "Royal Enfield Classic 350",
    category: "premium",
    price: 1299,
    originalPrice: 1599,
    mileage: "35 km/l",
    seating: 2,
    rating: 4.9,
    reviewCount: 189,
    image: "/images/bikes/royal-enfield.png",
    images: ["/images/bikes/royal-enfield.png"],
    engine: "349 cc",
    fuelType: "Petrol",
    transmission: "Manual - 5 Speed",
    weight: "195 kg",
    available: true,
    description:
      "The Royal Enfield Classic 350 is the ultimate ride for exploring Goa's scenic coastal roads. A timeless classic with a thumping engine and retro styling.",
    features: [
      "Dual Channel ABS",
      "Tripper Navigation",
      "Halogen Headlamp",
      "Electric Start",
      "Touring Friendly",
    ],
  },
  {
    id: "vespa-vxl-125",
    name: "Vespa VXL 125",
    category: "scooter",
    price: 599,
    mileage: "45 km/l",
    seating: 2,
    rating: 4.6,
    reviewCount: 156,
    image: "/images/bikes/vespa.png",
    images: ["/images/bikes/vespa.png"],
    engine: "124.45 cc",
    fuelType: "Petrol",
    transmission: "Automatic",
    weight: "114 kg",
    available: true,
    description:
      "The iconic Vespa VXL 125 combines Italian style with modern engineering. A head-turner on every Goa road with premium build quality.",
    features: [
      "LED DRL",
      "Digital Speedometer",
      "Chrome Accents",
      "USB Charging Port",
      "Premium Finish",
    ],
  },
  {
    id: "ktm-duke-200",
    name: "KTM Duke 200",
    category: "motorcycle",
    price: 999,
    originalPrice: 1199,
    mileage: "35 km/l",
    seating: 2,
    rating: 4.7,
    reviewCount: 142,
    image: "/images/bikes/ktm.png",
    images: ["/images/bikes/ktm.png"],
    engine: "199.5 cc",
    fuelType: "Petrol",
    transmission: "Manual - 6 Speed",
    weight: "159 kg",
    available: true,
    description:
      "The KTM Duke 200 is a sporty streetfighter perfect for thrill-seekers exploring Goa's winding roads. Powerful and agile with an aggressive design.",
    features: [
      "ABS",
      "LED Headlamp",
      "Digital Instrument Cluster",
      "Slipper Clutch",
      "Underbelly Exhaust",
    ],
  },
  {
    id: "bajaj-pulsar-150",
    name: "Bajaj Pulsar 150",
    category: "motorcycle",
    price: 699,
    mileage: "40 km/l",
    seating: 2,
    rating: 4.5,
    reviewCount: 198,
    image: "/images/bikes/pulsar.png",
    images: ["/images/bikes/pulsar.png"],
    engine: "149.5 cc",
    fuelType: "Petrol",
    transmission: "Manual - 5 Speed",
    weight: "144 kg",
    available: true,
    description:
      "The Bajaj Pulsar 150 is a reliable commuter motorcycle that balances power and efficiency. Great for long rides across Goa with comfortable ergonomics.",
    features: [
      "Twin Disc Brakes",
      "DTS-i Engine",
      "Projection Headlamp",
      "Digital Console",
      "Nitrox Suspension",
    ],
  },
  {
    id: "suzuki-access-125",
    name: "Suzuki Access 125",
    category: "scooter",
    price: 449,
    mileage: "48 km/l",
    seating: 2,
    rating: 4.6,
    reviewCount: 167,
    image: "/images/bikes/access.png",
    images: ["/images/bikes/access.png"],
    engine: "124 cc",
    fuelType: "Petrol",
    transmission: "Automatic",
    weight: "104 kg",
    available: true,
    description:
      "The Suzuki Access 125 offers a smooth riding experience with class-leading mileage. Perfect for couples exploring Goa comfortably.",
    features: [
      "LED Headlamp",
      "Bluetooth Connectivity",
      "External Fuel Filler",
      "Disc Brake",
      "Large Boot Space",
    ],
  },
  {
    id: "honda-activa-6g-red",
    name: "Honda Activa 6G DLX",
    category: "scooter",
    price: 449,
    mileage: "48 km/l",
    seating: 2,
    rating: 4.7,
    reviewCount: 145,
    image: "/images/bikes/activa.png",
    images: ["/images/bikes/activa.png"],
    engine: "109.51 cc",
    fuelType: "Petrol",
    transmission: "Automatic",
    weight: "107 kg",
    available: false,
    description:
      "The deluxe edition of the popular Honda Activa 6G with added features and premium finish.",
    features: [
      "LED Headlamp",
      "Deluxe Seat",
      "USB Charging",
      "Alloy Wheels",
      "Chrome Accents",
    ],
  },
  {
    id: "re-himalayan",
    name: "Royal Enfield Himalayan",
    category: "premium",
    price: 1599,
    originalPrice: 1899,
    mileage: "30 km/l",
    seating: 2,
    rating: 4.8,
    reviewCount: 98,
    image: "/images/bikes/royal-enfield.png",
    images: ["/images/bikes/royal-enfield.png"],
    engine: "411 cc",
    fuelType: "Petrol",
    transmission: "Manual - 5 Speed",
    weight: "199 kg",
    available: true,
    description:
      "The Royal Enfield Himalayan is built for adventure. Explore Goa's off-the-beaten-path trails and scenic backroads with confidence.",
    features: [
      "Dual Channel ABS",
      "Tripper Navigation",
      "Long Travel Suspension",
      "Windscreen",
      "Adventure Ready",
    ],
  },
];

export const categories = [
  { id: "all", label: "All Bikes" },
  { id: "scooter", label: "Scooters" },
  { id: "motorcycle", label: "Motorcycles" },
  { id: "premium", label: "Premium" },
];

export const priceRanges = [
  { id: "all", label: "All Prices", min: 0, max: Infinity },
  { id: "budget", label: "Under ₹500/day", min: 0, max: 500 },
  { id: "mid", label: "₹500 - ₹1000/day", min: 500, max: 1000 },
  { id: "premium", label: "Above ₹1000/day", min: 1000, max: Infinity },
];
