export interface Review {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  review: string;
  date: string;
  location: string;
  bikeRented: string;
}

export const reviews: Review[] = [
  {
    id: "1",
    name: "Arjun Mehta",
    avatar: "AM",
    rating: 5,
    review:
      "Absolutely amazing experience! The Activa was in perfect condition and the pickup was super smooth. Will definitely rent again on my next Goa trip.",
    date: "2 weeks ago",
    location: "Mumbai",
    bikeRented: "Honda Activa 6G",
  },
  {
    id: "2",
    name: "Priya Sharma",
    avatar: "PS",
    rating: 5,
    review:
      "Best bike rental service in Goa! The Royal Enfield Classic was a dream to ride along the coastal roads. Great customer support too.",
    date: "1 month ago",
    location: "Delhi",
    bikeRented: "Royal Enfield Classic 350",
  },
  {
    id: "3",
    name: "James Wilson",
    avatar: "JW",
    rating: 4,
    review:
      "Smooth booking process and well-maintained bikes. The Vespa was perfect for zipping around Panjim. Highly recommended for tourists!",
    date: "3 weeks ago",
    location: "London, UK",
    bikeRented: "Vespa VXL 125",
  },
  {
    id: "4",
    name: "Sneha Patel",
    avatar: "SP",
    rating: 5,
    review:
      "San & Sand made our Goa honeymoon so special! The scooter was clean, fuel tank was full, and they even suggested amazing routes. 10/10!",
    date: "1 week ago",
    location: "Bangalore",
    bikeRented: "Suzuki Access 125",
  },
  {
    id: "5",
    name: "Mike Chen",
    avatar: "MC",
    rating: 5,
    review:
      "Rented a KTM Duke for 5 days. Incredible ride through South Goa! The bike was spotless and the team was very professional.",
    date: "2 months ago",
    location: "Singapore",
    bikeRented: "KTM Duke 200",
  },
  {
    id: "6",
    name: "Ananya Reddy",
    avatar: "AR",
    rating: 4,
    review:
      "Very convenient service. Online booking was easy, prices are transparent, and no hidden charges. The scooter ride to Vagator was amazing!",
    date: "1 month ago",
    location: "Hyderabad",
    bikeRented: "Honda Activa 6G",
  },
];

export interface GoaDestination {
  id: string;
  name: string;
  category: "beach" | "fort" | "scenic";
  image: string;
  description: string;
  distance: string;
}

export const destinations: GoaDestination[] = [
  {
    id: "1",
    name: "Palolem Beach",
    category: "beach",
    image: "/images/goa/beach.png",
    description:
      "One of Goa's most beautiful crescent-shaped beaches with calm waters and stunning sunsets.",
    distance: "35 km from Panjim",
  },
  {
    id: "2",
    name: "Fort Aguada",
    category: "fort",
    image: "/images/goa/fort.png",
    description:
      "A well-preserved 17th-century Portuguese fort overlooking the Arabian Sea with a historic lighthouse.",
    distance: "18 km from Panjim",
  },
  {
    id: "3",
    name: "Coastal Highway Ride",
    category: "scenic",
    image: "/images/goa/scenic-road.png",
    description:
      "Experience the breathtaking coastal route connecting North and South Goa with palm-lined roads.",
    distance: "60 km scenic route",
  },
];

export const pickupLocations = [
  "Calangute",
  "Baga",
  "Panjim",
  "Anjuna",
  "Vagator",
  "Candolim",
  "Mapusa",
  "Margao",
  "Vasco da Gama",
  "Dabolim Airport",
];
