import iciciUpiQr from '../assets/upi-qr.jpg';

export const STORE_CONFIG = {
  storeName: 'GanaMandir Heritage Books',
  merchantUpiId: 'kishorek.rao@icici',
  merchantName: 'Kishore Kumar',
  qrImage: iciciUpiQr,
  freeDeliveryThreshold: 499,
  standardDeliveryFee: 49,
  supportEmail: 'info.tkgovindarao@gmail.com',
};

export const TEST_PAYMENT_CONFIG = {
  upiId: '8722209222@superyes',
  payeeName: 'Test Payment (HDFC 0364)',
  defaultAmount: '1',
};

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const UPI_HANDLES = {
  okicici: 'ICICI Bank (Google Pay)',
  okhdfcbank: 'HDFC Bank (Google Pay)',
  oksbi: 'State Bank of India (Google Pay)',
  okaxis: 'Axis Bank (Google Pay)',
  ybl: 'Yes Bank (PhonePe)',
  ibl: 'ICICI Bank (PhonePe)',
  axl: 'Axis Bank (PhonePe)',
  paytm: 'Paytm Payments Bank',
  ptyes: 'Paytm (Yes Bank)',
  ptaxis: 'Paytm (Axis Bank)',
  ptsbi: 'Paytm (SBI)',
  upi: 'BHIM / NPCI UPI',
  apl: 'Amazon Pay ICICI',
  yapl: 'Amazon Pay',
  icici: 'ICICI Bank iMobile',
  hdfcbank: 'HDFC Bank',
  sbi: 'State Bank of India',
};

export const BOOKS_CATALOG = [
  {
    id: 'book-compositions-purandaradasa',
    title: 'Compositions of Purandaradasa',
    subtitle: 'With Classical Swara Notations & Diacritical Script',
    author: 'Padmaja Kishore',
    editor: 'Based on compilations by Sangeetha Kalanidhi Sri T.K. Govinda Rao',
    category: 'Compositions & Notations',
    language: 'English (Diacritical) & Devanagari',
    binding: 'Hardcover',
    pages: 420,
    isbn: '978-81-94821-01-4',
    price: 499,
    mrp: 650,
    rating: 4.9,
    reviewsCount: 148,
    badge: 'Bestseller',
    inStock: true,
    stockCount: 24,
    deliveryDays: 3,
    coverImage: 'assets/Compositions of Purandaradasa - Padmaja Kishore_page-0001.jpg',
    description:
      'A meticulously curated volume featuring over 150 timeless keerthanas of Saint Sri Purandara Dasa with authentic SRGM swara notations, raga-tala lakshanas, and clear Roman-English diacritical & Devanagari scripts for students, teachers, and concert performers.',
    highlights: [
      'Complete Pallavi, Anupallavi, and Charanam lyrics with Swara notations',
      'Includes Raga arohana-avarohana and Tala beat markers',
      'Authored with reference to Smt. M.L. Vasanthakumari concert repertoire',
      'Archival-grade matte paper with durable stitched hardbound cover',
    ],
  },
  {
    id: 'book-dasa-gana-manjari',
    title: 'Dasa Gana Manjari',
    subtitle: 'Selected Devotional Keerthanas & Musical Lessons',
    author: 'Padmaja Kishore',
    editor: 'GanaMandir Heritage Series',
    category: 'Compositions & Notations',
    language: 'Kannada & English',
    binding: 'Paperback',
    pages: 310,
    isbn: '978-81-94821-02-1',
    price: 399,
    mrp: 520,
    rating: 4.8,
    reviewsCount: 96,
    badge: 'Popular Choice',
    inStock: true,
    stockCount: 18,
    deliveryDays: 3,
    coverImage: 'assets/Dasa Gana Manjari - Padmaja Kishore_page-0001.jpg',
    description:
      'An accessible companion for Carnatic vocalists and Haridasa enthusiasts, bringing together beloved devotional songs like Venkatachala Nilayam, Tallanisadiru Kandya, and Hari Chitta Satya with lyrical translations and tala structures.',
    highlights: [
      '100+ popular Dasa Sahitya compositions tuned in classical ragas',
      'Word-by-word meanings and philosophical context in English',
      'Beginner-friendly graded Sarali, Janta, and Geetham section',
      'Compact travel-friendly paperback edition for music classes',
    ],
  },
  {
    id: 'book-tkg-sangraha',
    title: 'Sri Purandara Dasa Keerthana Sangraha',
    subtitle: 'The Definitive 1,200+ Compositions Archive',
    author: 'Sangeetha Kalanidhi Sri T.K. Govinda Rao',
    editor: 'Ganamandir Trust Archival Edition',
    category: 'Heritage Archive',
    language: 'Devanagari & Roman Diacritical',
    binding: "Collector's Hardbound",
    pages: 560,
    isbn: '978-81-94821-03-8',
    price: 599,
    mrp: 799,
    rating: 5.0,
    reviewsCount: 215,
    badge: "Editor's Pick",
    inStock: true,
    stockCount: 12,
    deliveryDays: 4,
    coverImage: 'assets/TKG.jpg',
    description:
      'The magnum opus compiled by late Sangeetha Kalanidhi Sri T.K. Govinda Rao, preserving over 1,200 surviving compositions of the Pitamaha of Carnatic music with authentic notation, raga index, and scholarly commentary.',
    highlights: [
      'Comprehensive index of 1,200+ surviving Purandara Dasa compositions',
      'Dual-script presentation in Devanagari and Roman diacritics',
      'Detailed raga classification and historical commentary',
      'Gold-foiled collector binding ideal for libraries and vidwans',
    ],
  },
  {
    id: 'book-carnatic-box-set',
    title: 'Carnatic Vaggeyakara Heritage Box Set (4 Vols)',
    subtitle: 'Purandara Dasa, Tyagaraja, Dikshitar & Syama Sastry',
    author: 'Sri T.K. Govinda Rao',
    editor: 'GanaMandir Collector Edition',
    category: "Collector's Box Set",
    language: 'Sanskrit, Kannada & English',
    binding: 'Slipcase Box Set',
    pages: 1450,
    isbn: '978-81-94821-04-5',
    price: 1499,
    mrp: 1999,
    rating: 4.9,
    reviewsCount: 74,
    badge: 'Value Bundle',
    inStock: true,
    stockCount: 7,
    deliveryDays: 5,
    coverImage: 'assets/purandaradasa3.jpg',
    description:
      'A complete 4-volume slipcase edition uniting the compositions of Sri Purandara Dasa with the Carnatic Musical Trinity — Sri Tyagaraja, Sri Muddusvamy Dikshitar, and Sri Syama Sastry — edited and annotated by Sri T.K. Govinda Rao.',
    highlights: [
      '4 hardbound volumes housed in an embossed archival slipcase',
      'Over 2,400 classical compositions with swara notations',
      'Ideal gift for music institutions, performers, and connoisseurs',
      'Includes complimentary protective bookmark & raga quick-reference chart',
    ],
  },
];

export const calculateOrderTotals = (items = []) => {
  const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
  const sellingTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = mrpTotal - sellingTotal;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const deliveryFee =
    sellingTotal === 0 || sellingTotal >= STORE_CONFIG.freeDeliveryThreshold
      ? 0
      : STORE_CONFIG.standardDeliveryFee;
  const grandTotal = sellingTotal + deliveryFee;

  return {
    itemCount,
    mrpTotal,
    sellingTotal,
    discount,
    deliveryFee,
    grandTotal,
    totalSavings: discount + (sellingTotal >= STORE_CONFIG.freeDeliveryThreshold && sellingTotal > 0 ? STORE_CONFIG.standardDeliveryFee : 0),
  };
};

export const buildUpiUri = ({ amount, orderRef, note }) => {
  const params = new URLSearchParams({
    pa: STORE_CONFIG.merchantUpiId,
    pn: STORE_CONFIG.merchantName,
    am: Number(amount).toFixed(2),
    cu: 'INR',
    tn: note || `Book Order ${orderRef}`,
    tr: orderRef,
  });
  return `upi://pay?${params.toString()}`;
};

export const getEstimatedDeliveryDate = (days = 3) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};
