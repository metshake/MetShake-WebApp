import { ProductCategory, ServiceCategory } from '../types/metshake';

export interface CountryNode {
  name: string;
  code: string;
  currency: string;
  cities: Record<string, string[]>;
}

/**
 * Worldwide Country -> City -> Area directory across all continents,
 * complemented by live global OpenStreetMap Nominatim search for every city & street on Earth.
 */
export const LOCATION_TREE: CountryNode[] = [
  {
    name: 'Pakistan',
    code: 'PK',
    currency: 'PKR',
    cities: {
      Karachi: [
        'Malir',
        'DHA',
        'Gulshan-e-Iqbal',
        'Clifton',
        'North Nazimabad',
        'PECHS',
        'Saddar',
        'Civil Lines',
        'Korangi',
      ],
      Lahore: ['DHA Lahore', 'Gulberg', 'Model Town', 'Johar Town', 'Bahria Town'],
      Islamabad: ['F-7', 'F-10', 'G-11', 'DHA Islamabad', 'Blue Area'],
      Rawalpindi: ['Bahria Town', 'Saddar', 'Chaklala Scheme 3', 'Satellite Town'],
      Hyderabad: ['Latifabad', 'Qasimabad', 'Autobahn Road'],
      Faisalabad: ['Peoples Colony', 'D Ground', 'Madina Town'],
      Multan: ['Model Town', 'Cantt', 'Gulgasht Colony'],
      Peshawar: ['Hayatabad', 'University Town', 'Saddar'],
      Quetta: ['Jinnah Town', 'Cantt', 'Satellite Town'],
    },
  },
  {
    name: 'UAE',
    code: 'AE',
    currency: 'AED',
    cities: {
      Dubai: ['Dubai Marina', 'Downtown Dubai', 'Deira', 'JLT', 'Business Bay', 'Al Barsha'],
      'Abu Dhabi': ['Al Reem Island', 'Corniche', 'Khalifa City', 'Yas Island'],
      Sharjah: ['Al Majaz', 'Al Nahda', 'Muwaileh'],
    },
  },
  {
    name: 'Saudi Arabia',
    code: 'SA',
    currency: 'SAR',
    cities: {
      Riyadh: ['Al Olaya', 'Al Malqa', 'Diplomatic Quarter', 'Al Nakheel'],
      Jeddah: ['Al Rawdah', 'Al Hamra', 'Obhur'],
      Dammam: ['Al Faisaliyah', 'Corniche', 'Al Shati'],
    },
  },
  {
    name: 'Qatar',
    code: 'QA',
    currency: 'QAR',
    cities: {
      Doha: ['West Bay', 'The Pearl', 'Msheireb', 'Al Sadd'],
    },
  },
  {
    name: 'Kuwait',
    code: 'KW',
    currency: 'KWD',
    cities: {
      'Kuwait City': ['Salmiya', 'Hawalli', 'Sharq'],
    },
  },
  {
    name: 'Oman',
    code: 'OM',
    currency: 'OMR',
    cities: {
      Muscat: ['Qurum', 'Al Khuwair', 'Seeb', 'Muttrah'],
    },
  },
  {
    name: 'Turkey',
    code: 'TR',
    currency: 'TRY',
    cities: {
      Istanbul: ['Kadikoy', 'Besiktas', 'Sisli', 'Fatih'],
      Ankara: ['Cankaya', 'Kizilay', 'Yenimahalle'],
    },
  },
  {
    name: 'UK',
    code: 'GB',
    currency: 'GBP',
    cities: {
      London: ['Canary Wharf', 'Shoreditch', 'Kensington', 'Camden', 'Westminster'],
      Manchester: ['Deansgate', 'Northern Quarter', 'Didsbury'],
      Birmingham: ['Edgbaston', 'Digbeth', 'Jewellery Quarter'],
    },
  },
  {
    name: 'USA',
    code: 'US',
    currency: 'USD',
    cities: {
      'New York': ['Manhattan', 'Brooklyn', 'Queens'],
      'Los Angeles': ['Santa Monica', 'Downtown LA', 'Beverly Hills'],
      Chicago: ['The Loop', 'Lincoln Park', 'Wicker Park'],
      Houston: ['Midtown', 'Galleria', 'Sugar Land'],
      'San Francisco': ['SoMa', 'Mission District', 'Financial District'],
    },
  },
  {
    name: 'Canada',
    code: 'CA',
    currency: 'CAD',
    cities: {
      Toronto: ['Downtown', 'North York', 'Mississauga', 'Scarborough'],
      Vancouver: ['Downtown', 'Burnaby', 'Richmond'],
      Montreal: ['Ville-Marie', 'Plateau-Mont-Royal'],
    },
  },
  {
    name: 'Germany',
    code: 'DE',
    currency: 'EUR',
    cities: {
      Berlin: ['Mitte', 'Kreuzberg', 'Charlottenburg'],
      Munich: ['Altstadt', 'Schwabing', 'Maxvorstadt'],
      Frankfurt: ['Innenstadt', 'Sachsenhausen'],
    },
  },
  {
    name: 'France',
    code: 'FR',
    currency: 'EUR',
    cities: {
      Paris: ['Le Marais', 'Saint-Germain', 'La Defense'],
      Lyon: ['Presquile', 'Part-Dieu'],
    },
  },
  {
    name: 'Spain',
    code: 'ES',
    currency: 'EUR',
    cities: {
      Madrid: ['Salamanca', 'Centro', 'Chamberi'],
      Barcelona: ['Eixample', 'El Born', 'Gracia'],
    },
  },
  {
    name: 'Italy',
    code: 'IT',
    currency: 'EUR',
    cities: {
      Milan: ['Centro Storico', 'Brera', 'Porta Nuova'],
      Rome: ['Centro', 'Trastevere', 'Prati'],
    },
  },
  {
    name: 'Netherlands',
    code: 'NL',
    currency: 'EUR',
    cities: {
      Amsterdam: ['Centrum', 'Jordaan', 'Zuid'],
      Rotterdam: ['Centrum', 'Kralingen'],
    },
  },
  {
    name: 'India',
    code: 'IN',
    currency: 'INR',
    cities: {
      Mumbai: ['Bandra', 'Andheri', 'Lower Parel', 'Colaba'],
      Delhi: ['Connaught Place', 'Hauz Khas', 'Dwarka'],
      Bangalore: ['Indiranagar', 'Koramangala', 'Whitefield'],
    },
  },
  {
    name: 'Bangladesh',
    code: 'BD',
    currency: 'BDT',
    cities: {
      Dhaka: ['Gulshan', 'Banani', 'Dhanmondi', 'Uttara'],
      Chattogram: ['Agrabad', 'Nasirabad'],
    },
  },
  {
    name: 'Malaysia',
    code: 'MY',
    currency: 'MYR',
    cities: {
      'Kuala Lumpur': ['KLCC', 'Bukit Bintang', 'Bangsar', 'Mont Kiara'],
      Penang: ['George Town', 'Bayan Lepas'],
    },
  },
  {
    name: 'Indonesia',
    code: 'ID',
    currency: 'IDR',
    cities: {
      Jakarta: ['Menteng', 'Sudirman', 'Kemang'],
      Bali: ['Ubud', 'Seminyak', 'Canggu'],
    },
  },
  {
    name: 'Singapore',
    code: 'SG',
    currency: 'SGD',
    cities: {
      Singapore: ['Marina Bay', 'Orchard', 'Tanjong Pagar', 'Jurong East'],
    },
  },
  {
    name: 'Japan',
    code: 'JP',
    currency: 'JPY',
    cities: {
      Tokyo: ['Shibuya', 'Shinjuku', 'Minato', 'Ginza'],
      Osaka: ['Namba', 'Umeda'],
    },
  },
  {
    name: 'South Korea',
    code: 'KR',
    currency: 'KRW',
    cities: {
      Seoul: ['Gangnam', 'Itaewon', 'Hongdae', 'Jongno'],
    },
  },
  {
    name: 'China',
    code: 'CN',
    currency: 'CNY',
    cities: {
      Shanghai: ['Pudong', 'JingAn', 'Huangpu'],
      Beijing: ['Chaoyang', 'Haidian'],
      Shenzhen: ['Nanshan', 'Futian'],
    },
  },
  {
    name: 'Australia',
    code: 'AU',
    currency: 'AUD',
    cities: {
      Sydney: ['CBD', 'Surry Hills', 'Parramatta', 'Bondi'],
      Melbourne: ['CBD', 'Southbank', 'Fitzroy'],
    },
  },
  {
    name: 'Egypt',
    code: 'EG',
    currency: 'EGP',
    cities: {
      Cairo: ['Zamalek', 'Maadi', 'New Cairo', 'Nasr City'],
      Alexandria: ['Smouha', 'Stanley'],
    },
  },
  {
    name: 'Nigeria',
    code: 'NG',
    currency: 'NGN',
    cities: {
      Lagos: ['Victoria Island', 'Lekki', 'Ikeja'],
      Abuja: ['Maitama', 'Wuse II', 'Garki'],
    },
  },
  {
    name: 'South Africa',
    code: 'ZA',
    currency: 'ZAR',
    cities: {
      Johannesburg: ['Sandton', 'Rosebank', 'Midrand'],
      'Cape Town': ['City Bowl', 'Sea Point', 'Century City'],
    },
  },
  {
    name: 'Kenya',
    code: 'KE',
    currency: 'KES',
    cities: {
      Nairobi: ['Westlands', 'Kilimani', 'CBD'],
    },
  },
  {
    name: 'Brazil',
    code: 'BR',
    currency: 'BRL',
    cities: {
      'Sao Paulo': ['Paulista', 'Pinheiros', 'Itaim Bibi'],
      'Rio de Janeiro': ['Copacabana', 'Ipanema', 'Barra'],
    },
  },
  {
    name: 'Mexico',
    code: 'MX',
    currency: 'MXN',
    cities: {
      'Mexico City': ['Polanco', 'Roma Norte', 'Condesa'],
      Monterrey: ['San Pedro', 'Centro'],
    },
  },
];

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'All',
  'Mobiles',
  'Electronics',
  'Vehicles',
  'Real Estate',
  'Fashion',
  'Home & Furniture',
  'Appliances',
  'Wellness & Health',
  'Other Products',
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'All',
  'Plumbing',
  'Electrical Work',
  'Graphic Design',
  'Web Development',
  'Freelancing',
  'Tutoring',
  'Home Services',
  'Professional Services',
  'Other Services',
];

export function getCitiesForCountry(country: string): string[] {
  const node = LOCATION_TREE.find(
    (c) => c.name.toLowerCase() === country.toLowerCase()
  );
  return node ? Object.keys(node.cities) : [];
}

export function getAreasForCity(country: string, city: string): string[] {
  const node = LOCATION_TREE.find(
    (c) => c.name.toLowerCase() === country.toLowerCase()
  );
  if (!node) return [];
  const exact = node.cities[city];
  if (exact) return exact;
  const key = Object.keys(node.cities).find(
    (k) => k.toLowerCase() === city.toLowerCase()
  );
  return key ? node.cities[key] : [];
}
