export interface Booking {
  id: string;
  bikeId: string;
  bikeName: string;
  bikeImage: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  status: "active" | "upcoming" | "completed" | "cancelled";
  totalAmount: number;
  paymentStatus: "paid" | "pending" | "refunded";
  duration: number;
}

export const userBookings: Booking[] = [
  {
    id: "BK-2024-001",
    bikeId: "honda-activa-6g",
    bikeName: "Honda Activa 6G",
    bikeImage: "/images/bikes/activa.png",
    pickupDate: "2024-12-20",
    returnDate: "2024-12-25",
    pickupLocation: "Calangute",
    status: "active",
    totalAmount: 1995,
    paymentStatus: "paid",
    duration: 5,
  },
  {
    id: "BK-2024-002",
    bikeId: "royal-enfield-classic-350",
    bikeName: "Royal Enfield Classic 350",
    bikeImage: "/images/bikes/royal-enfield.png",
    pickupDate: "2025-01-05",
    returnDate: "2025-01-08",
    pickupLocation: "Panjim",
    status: "upcoming",
    totalAmount: 3897,
    paymentStatus: "paid",
    duration: 3,
  },
  {
    id: "BK-2024-003",
    bikeId: "vespa-vxl-125",
    bikeName: "Vespa VXL 125",
    bikeImage: "/images/bikes/vespa.png",
    pickupDate: "2024-11-10",
    returnDate: "2024-11-14",
    pickupLocation: "Baga",
    status: "completed",
    totalAmount: 2396,
    paymentStatus: "paid",
    duration: 4,
  },
  {
    id: "BK-2024-004",
    bikeId: "ktm-duke-200",
    bikeName: "KTM Duke 200",
    bikeImage: "/images/bikes/ktm.png",
    pickupDate: "2024-10-15",
    returnDate: "2024-10-17",
    pickupLocation: "Anjuna",
    status: "cancelled",
    totalAmount: 1998,
    paymentStatus: "refunded",
    duration: 2,
  },
  {
    id: "BK-2024-005",
    bikeId: "bajaj-pulsar-150",
    bikeName: "Bajaj Pulsar 150",
    bikeImage: "/images/bikes/pulsar.png",
    pickupDate: "2024-09-01",
    returnDate: "2024-09-07",
    pickupLocation: "Mapusa",
    status: "completed",
    totalAmount: 4194,
    paymentStatus: "paid",
    duration: 6,
  },
];

export interface AdminBooking extends Booking {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export const adminBookings: AdminBooking[] = [
  {
    ...userBookings[0],
    customerName: "Arjun Mehta",
    customerEmail: "arjun@email.com",
    customerPhone: "+91 98765 43210",
  },
  {
    ...userBookings[1],
    customerName: "Priya Sharma",
    customerEmail: "priya@email.com",
    customerPhone: "+91 87654 32109",
  },
  {
    ...userBookings[2],
    customerName: "James Wilson",
    customerEmail: "james@email.com",
    customerPhone: "+44 7911 123456",
  },
  {
    ...userBookings[3],
    customerName: "Sneha Patel",
    customerEmail: "sneha@email.com",
    customerPhone: "+91 76543 21098",
  },
  {
    ...userBookings[4],
    customerName: "Mike Chen",
    customerEmail: "mike@email.com",
    customerPhone: "+65 8123 4567",
  },
];

export const adminStats = {
  totalRevenue: 245890,
  totalBookings: 1247,
  activeRentals: 38,
  totalCustomers: 892,
  monthlyRevenue: [
    { month: "Jul", revenue: 18500 },
    { month: "Aug", revenue: 22300 },
    { month: "Sep", revenue: 19800 },
    { month: "Oct", revenue: 28500 },
    { month: "Nov", revenue: 35200 },
    { month: "Dec", revenue: 42100 },
  ],
};
