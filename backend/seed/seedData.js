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
    email: 'organizer@pulseevent.com',
    password: 'Password123!',
    role: 'organizer',
    phone: '+91 98765 43210',
    organization: 'Pulse Event Live & Cinemas',
  });

  const organizer2 = await User.create({
    name: 'Neha Kapoor',
    email: 'neha@pulseevent.com',
    password: 'Password123!',
    role: 'organizer',
    phone: '+91 98111 22334',
    organization: 'Comedy & Arena Tours India',
  });

  const studentUser = await User.create({
    name: 'Simar Kaur',
    email: 'student@pulseevent.com',
    password: 'Password123!',
    role: 'user',
    phone: '+91 99887 76655',
  });

  const eventsData = [
    {
      title: 'Samay Raina: Still Alive & Unfiltered (India Tour)',
      description:
        'Catch Samay Raina live on his 2026–2027 India Arena Tour with unhinged crowd work, dark observational humor, and unfiltered storytelling. Strictly 18+ | Phone-Free Experience (devices secured in locked pouches at entry).',
      category: 'Stand-Up Comedy',
      date: daysFromNow(8),
      time: '19:30',
      venue: 'Indira Gandhi (IG) Indoor Stadium',
      city: 'New Delhi',
      price: 999,
      vipPrice: 2499,
      totalSeats: 450,
      availableSeats: 64,
      imageUrl: '/images/samay-poster.jpg',
      tags: ['Samay Raina', 'Unfiltered', '18+', 'Phone-Free'],
      promoCode: 'LATENT15',
      promoDiscountPercent: 15,
      organizer: organizer2._id,
      averageRating: 4.9,
      reviewCount: 1,
    },
    {
      title: 'Samay Raina Live — Mumbai Arena Special',
      description:
        'Samay Raina brings his flagship stand-up special to Mumbai for one mega night of chess-nerd lore, rapid crowd interactions, and brand-new tour material. Strictly 18+ | Phone-free venue.',
      category: 'Stand-Up Comedy',
      date: daysFromNow(14),
      time: '20:00',
      venue: 'Dome SVP Stadium, Worli',
      city: 'Mumbai',
      price: 1199,
      vipPrice: 2999,
      totalSeats: 500,
      availableSeats: 112,
      imageUrl: '/images/samay-poster.jpg',
      tags: ['Samay Raina', 'Stand-Up', 'Mumbai', '18+'],
      promoCode: 'SAMAY10',
      promoDiscountPercent: 10,
      organizer: organizer2._id,
      averageRating: 4.8,
      reviewCount: 0,
    },
    {
      title: 'Avengers: Doomsday (IMAX 3D — English & Hindi)',
      description:
        'Marvel Studios monumental cinematic event directed by Anthony & Joe Russo, starring Robert Downey Jr. as Doctor Doom alongside Chris Evans and Chris Hemsworth. Experience multiversal action in crystal-clear IMAX 3D.',
      category: 'Movies',
      date: daysFromNow(12),
      time: '19:30',
      venue: 'PVR ICON IMAX, Select Citywalk',
      city: 'New Delhi',
      price: 450,
      vipPrice: 950,
      totalSeats: 240,
      availableSeats: 52,
      imageUrl: '/images/avengers-doomsday.jpg',
      tags: ['Movie', 'IMAX 3D', 'Marvel', 'Action'],
      promoCode: 'IMAX20',
      promoDiscountPercent: 20,
      organizer: organizer1._id,
      averageRating: 4.9,
      reviewCount: 1,
    },
    {
      title: 'King — Shah Rukh Khan (Hindi | Dolby Atmos)',
      description:
        'Shah Rukh Khan returns to the big screen alongside Suhana Khan and Deepika Padukone in this high-octane holiday action thriller. Book Standard Multiplex or Insignia VIP Recliner seats now.',
      category: 'Movies',
      date: daysFromNow(19),
      time: '20:15',
      venue: 'INOX Laserplex, R City Mall',
      city: 'Mumbai',
      price: 320,
      vipPrice: 720,
      totalSeats: 220,
      availableSeats: 88,
      imageUrl: '/images/king-poster.jpg',
      tags: ['Movie', 'Bollywood', 'SRK', 'Dolby Atmos'],
      promoCode: 'MOVIE15',
      promoDiscountPercent: 15,
      organizer: organizer1._id,
      averageRating: 4.8,
      reviewCount: 0,
    },
    {
      title: 'Dune: Part Three (IMAX 2D)',
      description:
        'Denis Villeneuve concludes the epic sci-fi saga starring Timothee Chalamet, Zendaya, Florence Pugh, and Robert Pattinson. Presented in expanded IMAX aspect ratio with earth-shaking sound.',
      category: 'Movies',
      date: daysFromNow(13),
      time: '18:45',
      venue: 'Cinepolis IMAX, Orion Mall',
      city: 'Bengaluru',
      price: 420,
      vipPrice: 880,
      totalSeats: 210,
      availableSeats: 94,
      imageUrl: '/images/dune-3.jpg',
      tags: ['Movie', 'Sci-Fi', 'IMAX', 'Hollywood'],
      promoCode: 'DUNE10',
      promoDiscountPercent: 10,
      organizer: organizer1._id,
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'Maatrubhumi — Hindi Patriotic Action Drama',
      description:
        'Starring Salman Khan and Chitrangda Singh, directed by Apoorva Lakhia. An intense, gritty big-screen tribute inspired by real-life military bravery.',
      category: 'Movies',
      date: daysFromNow(3),
      time: '17:00',
      venue: 'PVR Cinemas, Elante Mall',
      city: 'Chandigarh',
      price: 280,
      vipPrice: 620,
      totalSeats: 190,
      availableSeats: 76,
      imageUrl: '/images/maatrubhumi-poster.jpg',
      tags: ['Movie', 'Bollywood', 'Action', 'Chandigarh'],
      promoCode: 'PVR10',
      promoDiscountPercent: 10,
      organizer: organizer1._id,
      averageRating: 4.6,
      reviewCount: 0,
    },
    {
      title: 'Anubhav Singh Bassi: Kisi Ko Batana Mat',
      description:
        'Bassi brings his signature conversational storytelling about hostel life, law school, and career chaos on the closing arena leg of Kisi Ko Batana Mat.',
      category: 'Stand-Up Comedy',
      date: daysFromNow(10),
      time: '19:00',
      venue: 'Koramangala Indoor Stadium',
      city: 'Bengaluru',
      price: 799,
      vipPrice: 1799,
      totalSeats: 300,
      availableSeats: 43,
      imageUrl: '/images/bassi-poster.jpg',
      tags: ['Bassi', 'Stand-Up', 'Comedy Tour'],
      promoCode: 'BASSI15',
      promoDiscountPercent: 15,
      organizer: organizer2._id,
      averageRating: 4.8,
      reviewCount: 0,
    },
    {
      title: 'Zakir Khan: Papa Yaar (Live Special)',
      description:
        'An emotional yet hilarious observational set by Zakir Khan celebrating the unspoken bond between Indian fathers and sons—part of his final 2026 live tour run.',
      category: 'Stand-Up Comedy',
      date: daysFromNow(16),
      time: '19:30',
      venue: 'Sri Shanmukhananda Auditorium',
      city: 'Mumbai',
      price: 899,
      vipPrice: 1999,
      totalSeats: 280,
      availableSeats: 29,
      imageUrl: '/images/zakir-poster.jpg',
      tags: ['Zakir Khan', 'Papa Yaar', 'Storytelling'],
      promoCode: 'SAKHT10',
      promoDiscountPercent: 10,
      organizer: organizer2._id,
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'Munawar Faruqui: Beedi (Stand-Up Special)',
      description:
        'Sharp observational comedy blending raw personal stories and punchy crowd interactions in Munawar Faruqui’s latest touring special.',
      category: 'Stand-Up Comedy',
      date: daysFromNow(11),
      time: '20:30',
      venue: 'Tagore Theatre',
      city: 'Chandigarh',
      price: 699,
      vipPrice: 1499,
      totalSeats: 220,
      availableSeats: 58,
      imageUrl: '/images/munawar-poster.jpg',
      tags: ['Munawar', 'Stand-Up', 'Live Show'],
      promoCode: 'COMEDY20',
      promoDiscountPercent: 20,
      organizer: organizer2._id,
      averageRating: 4.7,
      reviewCount: 0,
    },
    {
      title: 'Indie Nights: Neon Echoes Live Concert',
      description:
        'An open-air evening of indie rock, synth-pop, and acoustic sets featuring three acclaimed touring bands under stadium lights.',
      category: 'Music & Concerts',
      date: daysFromNow(9),
      time: '19:00',
      venue: 'JLN Stadium Lawn Arena',
      city: 'New Delhi',
      price: 799,
      vipPrice: 1599,
      totalSeats: 350,
      availableSeats: 210,
      imageUrl: '/images/concert-live.jpg',
      tags: ['Live Music', 'Indie', 'Concert'],
      promoCode: 'MUSIC15',
      promoDiscountPercent: 15,
      organizer: organizer1._id,
      averageRating: 4.7,
      reviewCount: 0,
    },
    {
      title: 'Full Stack & AI Builders Summit 2026',
      description:
        'Full-day hands-on engineering summit covering MERN architecture, production AI workflows, and live portfolio reviews with senior engineers.',
      category: 'Tech & Workshops',
      date: daysFromNow(15),
      time: '09:30',
      venue: 'T-Hub Phase 2 Auditorium',
      city: 'Hyderabad',
      price: 499,
      vipPrice: 999,
      totalSeats: 180,
      availableSeats: 145,
      imageUrl: '/images/tech-summit.jpg',
      tags: ['MERN', 'AI', 'Tech Summit'],
      promoCode: 'EARLY20',
      promoDiscountPercent: 20,
      organizer: organizer1._id,
      averageRating: 4.8,
      reviewCount: 0,
    },
    {
      title: 'Sunrise 10K City Marathon & Wellness Expo',
      description:
        'Chip-timed 10K and 5K community run through scenic boulevards followed by recovery stretching, hydration zones, and finisher medals.',
      category: 'Sports & Fitness',
      date: daysFromNow(22),
      time: '05:45',
      venue: 'Sukhna Lake Promenade',
      city: 'Chandigarh',
      price: 299,
      vipPrice: 599,
      totalSeats: 500,
      availableSeats: 412,
      imageUrl: '/images/marathon-run.jpg',
      tags: ['Marathon', 'Fitness', '10K'],
      promoCode: 'RUN10',
      promoDiscountPercent: 10,
      organizer: organizer1._id,
      averageRating: 4.8,
      reviewCount: 0,
    },
  ];

  const createdEvents = await Event.insertMany(eventsData);

  studentUser.savedEvents = [createdEvents[0]._id, createdEvents[2]._id];
  await studentUser.save();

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
      discountAmount: 750,
      totalAmount: createdEvents[0].vipPrice * 2 - 750,
      promoApplied: 'LATENT15',
      status: 'confirmed',
      checkedIn: false,
    },
    {
      bookingCode: 'EP-DEMO02',
      event: createdEvents[2]._id,
      user: studentUser._id,
      attendeeName: studentUser.name,
      attendeeEmail: studentUser.email,
      ticketTier: 'standard',
      quantity: 2,
      unitPrice: createdEvents[2].price,
      discountAmount: 180,
      totalAmount: createdEvents[2].price * 2 - 180,
      promoApplied: 'IMAX20',
      status: 'confirmed',
      checkedIn: false,
    },
  ]);

  await Review.create([
    {
      event: createdEvents[0]._id,
      user: studentUser._id,
      rating: 5,
      comment: 'Samay Raina crowd work is unmatched—grabbed VIP passes using LATENT15!',
    },
    {
      event: createdEvents[2]._id,
      user: studentUser._id,
      rating: 5,
      comment: 'IMAX 3D booking on Pulse Event was super smooth and instant QR pass worked great.',
    },
  ]);

  return { seeded: true, eventsCount: createdEvents.length };
};

if (require.main === module) {
  (async () => {
    try {
      await mongoose.connect(
        process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventpulse_capstone'
      );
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
