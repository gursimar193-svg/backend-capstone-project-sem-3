const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Review = require('../models/Review');

dotenv.config();

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const seedDatabase = async ({ reset = false } = {}) => {
  const existingUsers = await User.countDocuments();
  const existingEvents = await Event.countDocuments();

  if (!reset && (existingUsers > 0 || existingEvents > 0)) {
    return { seeded: false, reason: 'Database already contains data' };
  }

  if (reset) {
    await Promise.all([
      Review.deleteMany({}),
      Booking.deleteMany({}),
      Event.deleteMany({}),
      User.deleteMany({}),
    ]);
  }

  const organizer1 = await User.create({
    name: 'Aarav Mehta',
    email: 'organizer@eventpulse.com',
    password: 'Password123!',
    role: 'organizer',
    phone: '+91 98765 43210',
    organization: 'PulseLive Productions',
  });

  const organizer2 = await User.create({
    name: 'Neha Kapoor',
    email: 'neha@techsummit.in',
    password: 'Password123!',
    role: 'organizer',
    phone: '+91 98111 22334',
    organization: 'NextGen Builders Guild',
  });

  const studentUser = await User.create({
    name: 'Simar Kaur',
    email: 'student@eventpulse.com',
    password: 'Password123!',
    role: 'user',
    phone: '+91 99887 76655',
  });

  const eventsData = [
    {
      title: 'Full Stack & AI Builders Summit 2026',
      description:
        'A full-day hands-on engineering summit covering MERN architecture, production LLM workflows, distributed systems, and live portfolio reviews with senior engineers.',
      category: 'Tech & Workshops',
      date: daysFromNow(12),
      time: '09:30',
      venue: 'India Habitat Centre, Stein Auditorium',
      city: 'New Delhi',
      price: 499,
      vipPrice: 999,
      totalSeats: 180,
      availableSeats: 162,
      tags: ['MERN', 'AI', 'System Design', 'Networking'],
      promoCode: 'EARLY20',
      promoDiscountPercent: 20,
      organizer: organizer1._id,
      averageRating: 4.8,
      reviewCount: 1,
    },
    {
      title: 'Indie Nights: Neon Echoes Live Concert',
      description:
        'Experience an unforgettable open-air evening of indie rock, synth-pop, and acoustic sets featuring three acclaimed touring bands under stadium lights.',
      category: 'Music & Concerts',
      date: daysFromNow(7),
      time: '19:00',
      venue: 'JLN Stadium Lawn Arena',
      city: 'New Delhi',
      price: 799,
      vipPrice: 1599,
      totalSeats: 350,
      availableSeats: 290,
      tags: ['Live Music', 'Indie', 'Concert', 'Weekend'],
      promoCode: 'MUSIC15',
      promoDiscountPercent: 15,
      organizer: organizer1._id,
      averageRating: 4.9,
      reviewCount: 1,
    },
    {
      title: 'Founders & Product Leaders Mixer',
      description:
        'Curated evening networking for startup founders, product managers, and angel investors. Includes lightning demos, fireside chat, and high-tea.',
      category: 'Business & Networking',
      date: daysFromNow(18),
      time: '17:30',
      venue: '91Springboard Koramangala Hub',
      city: 'Bengaluru',
      price: 650,
      vipPrice: 1200,
      totalSeats: 90,
      availableSeats: 74,
      tags: ['Startups', 'Product', 'Founders'],
      promoCode: 'FOUNDER10',
      promoDiscountPercent: 10,
      organizer: organizer2._id,
      averageRating: 4.5,
      reviewCount: 0,
    },
    {
      title: 'Modern Pottery & Canvas Art Retreat',
      description:
        'Unwind with a guided 3-hour wheel-throwing pottery and acrylic texture painting workshop. All clay, tools, canvases, and refreshments are included.',
      category: 'Arts & Culture',
      date: daysFromNow(10),
      time: '15:00',
      venue: 'Kala Ghoda Studio Loft',
      city: 'Mumbai',
      price: 899,
      vipPrice: 1399,
      totalSeats: 40,
      availableSeats: 11,
      tags: ['Pottery', 'Art', 'Weekend Workshop'],
      promoCode: 'ART20',
      promoDiscountPercent: 20,
      organizer: organizer1._id,
      averageRating: 4.7,
      reviewCount: 0,
    },
    {
      title: 'Stand-Up Comedy Special: Late Night Chaos',
      description:
        'Five top touring comedians bring brand-new crowd work, observational humor, and musical comedy to an intimate theater stage.',
      category: 'Food & Comedy',
      date: daysFromNow(5),
      time: '20:30',
      venue: 'Canvas Laugh Club',
      city: 'Chandigarh',
      price: 399,
      vipPrice: 749,
      totalSeats: 120,
      availableSeats: 38,
      tags: ['Comedy', 'Standup', 'Nightlife'],
      promoCode: 'LAUGH25',
      promoDiscountPercent: 25,
      organizer: organizer1._id,
      averageRating: 4.6,
      reviewCount: 0,
    },
    {
      title: 'Sunrise 10K City Marathon & Wellness Expo',
      description:
        'Chip-timed 10K and 5K community run through green city boulevards followed by recovery stretching, hydration booths, and finisher medals.',
      category: 'Sports & Fitness',
      date: daysFromNow(25),
      time: '05:45',
      venue: 'Sukhna Lake Promenade',
      city: 'Chandigarh',
      price: 299,
      vipPrice: 599,
      totalSeats: 500,
      availableSeats: 412,
      tags: ['Marathon', 'Fitness', '10K', 'Outdoor'],
      promoCode: 'RUN10',
      promoDiscountPercent: 10,
      organizer: organizer2._id,
      averageRating: 4.8,
      reviewCount: 0,
    },
    {
      title: 'React & MongoDB Performance Deep Dive',
      description:
        'Intermediate practical bootcamp on indexing strategies, aggregation pipelines, React rendering optimization, and REST API security best practices.',
      category: 'Tech & Workshops',
      date: daysFromNow(15),
      time: '11:00',
      venue: 'T-Hub Phase 2 Auditorium',
      city: 'Hyderabad',
      price: 0,
      vipPrice: 350,
      totalSeats: 150,
      availableSeats: 118,
      tags: ['Free Entry', 'React', 'MongoDB', 'Bootcamp'],
      promoCode: '',
      promoDiscountPercent: 0,
      organizer: organizer2._id,
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'Artisanal Street Food & Acoustic Carnival',
      description:
        'Over 35 curated food pop-ups, craft mocktail bars, dessert stalls, and sunset acoustic performances for friends and families.',
      category: 'Food & Comedy',
      date: daysFromNow(21),
      time: '16:00',
      venue: 'Jio World Garden',
      city: 'Mumbai',
      price: 250,
      vipPrice: 699,
      totalSeats: 400,
      availableSeats: 325,
      tags: ['Food Festival', 'Music', 'Family'],
      promoCode: 'FEAST15',
      promoDiscountPercent: 15,
      organizer: organizer1._id,
      averageRating: 4.4,
      reviewCount: 0,
    },
  ];

  const createdEvents = await Event.insertMany(eventsData);

  // Add sample saved events for demo student user
  studentUser.savedEvents = [createdEvents[0]._id, createdEvents[3]._id];
  await studentUser.save();

  // Create sample bookings for studentUser
  await Booking.create([
    {
      bookingCode: 'EP-DEMO01',
      event: createdEvents[0]._id,
      user: studentUser._id,
      attendeeName: studentUser.name,
      attendeeEmail: studentUser.email,
      ticketTier: 'vip',
      quantity: 2,
      unitPrice: createdEvents[0].vipPrice,
      discountAmount: 400,
      totalAmount: createdEvents[0].vipPrice * 2 - 400,
      promoApplied: 'EARLY20',
      status: 'confirmed',
      checkedIn: false,
    },
    {
      bookingCode: 'EP-DEMO02',
      event: createdEvents[1]._id,
      user: studentUser._id,
      attendeeName: studentUser.name,
      attendeeEmail: studentUser.email,
      ticketTier: 'standard',
      quantity: 1,
      unitPrice: createdEvents[1].price,
      discountAmount: 0,
      totalAmount: createdEvents[1].price,
      promoApplied: '',
      status: 'confirmed',
      checkedIn: true,
      checkedInAt: new Date(),
    },
  ]);

  await Review.create([
    {
      event: createdEvents[0]._id,
      user: studentUser._id,
      rating: 5,
      comment: 'Super informative agenda and great speaker lineup! Looking forward to the live MERN architecture session.',
    },
    {
      event: createdEvents[1]._id,
      user: studentUser._id,
      rating: 5,
      comment: 'Last year’s concert production was phenomenal—VIP pass check-in was seamless.',
    },
  ]);

  return { seeded: true, eventsCount: createdEvents.length };
};

if (require.main === module) {
  (async () => {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('Connected to MongoDB for seeding...');
      const result = await seedDatabase({ reset: true });
      console.log('Seed complete:', result);
      process.exit(0);
    } catch (err) {
      console.error('Seed failed:', err);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };
