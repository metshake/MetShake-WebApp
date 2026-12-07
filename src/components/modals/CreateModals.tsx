import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Megaphone,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { useMetShake } from '../../context/MetShakeContext';
import {
  LOCATION_TREE,
  PRODUCT_CATEGORIES,
  SERVICE_CATEGORIES,
  getAreasForCity,
  getCitiesForCountry,
} from '../../data/locations';
import {
  IMG_CIVIC,
  IMG_IPHONE,
  IMG_MACBOOK,
  IMG_SHOWROOM,
  IMG_VILLA,
  IMG_WEBDESIGN,
} from '../../data/seedData';
import { imgbbAdapter } from '../../services/adapters';
import { formatPkr, getStoriesForRole } from '../../utils/marketplaceLogic';
import { Avatar, SmartImage } from '../common/BrandAssets';

const SAMPLE_MEDIA = [
  { label: 'Flagship Phone', url: IMG_IPHONE },
  { label: 'Laptop Studio', url: IMG_MACBOOK },
  { label: 'White Sedan', url: IMG_CIVIC },
  { label: 'Web Design Studio', url: IMG_WEBDESIGN },
  { label: 'Modern Townhouse', url: IMG_VILLA },
  { label: 'Showroom', url: IMG_SHOWROOM },
];

export function CreateListingModal() {
  const {
    createListingOpen,
    setCreateListingOpen,
    createListing,
    selectedLocation,
    currentUser,
  } = useMetShake();

  const [kind, setKind] = useState<'product' | 'service'>('product');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Mobiles');
  const [pricePkr, setPricePkr] = useState('45000');
  const [condition, setCondition] = useState<
    'Brand New' | 'Like New' | 'Used - Good' | 'Refurbished'
  >('Like New');
  const [imageUrl, setImageUrl] = useState(IMG_IPHONE);
  const [videoUrl, setVideoUrl] = useState('');
  const [country, setCountry] = useState(selectedLocation.country);
  const [city, setCity] = useState(selectedLocation.city);
  const [area, setArea] = useState(selectedLocation.area);
  const [whatsappEnabled, setWhatsappEnabled] = useState(
    Boolean(currentUser?.phone)
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    currentUser?.phone?.replace(/\D/g, '') || ''
  );
  const [isMature, setIsMature] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!createListingOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCreateListingOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [createListingOpen, setCreateListingOpen]);

  if (!createListingOpen) return null;

  const cats = (kind === 'product' ? PRODUCT_CATEGORIES : SERVICE_CATEGORIES).filter(
    (c) => c !== 'All'
  );
  const cities = getCitiesForCountry(country);
  const areas = getAreasForCity(country, city);

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await imgbbAdapter.uploadImageFile(file);
    setImageUrl(res.url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4 || description.trim().length < 8) {
      setError('Please enter a clear title and description.');
      return;
    }
    const price = Number(pricePkr);
    if (!Number.isFinite(price) || price <= 0) {
      setError('Enter a valid price in PKR.');
      return;
    }
    createListing({
      title: title.trim(),
      description: description.trim(),
      kind,
      category,
      pricePkr: price,
      condition: kind === 'product' ? condition : undefined,
      images: [imageUrl],
      videoUrl: videoUrl.trim() || undefined,
      location: { country, city, area, source: 'manual' },
      contactPhone:
        whatsappEnabled && (whatsappNumber.trim() || currentUser?.phone)
          ? currentUser?.phone || `+${whatsappNumber.replace(/\D/g, '')}`
          : undefined,
      whatsappEnabled: Boolean(whatsappEnabled && (whatsappNumber.trim() || currentUser?.phone)),
      whatsappNumber:
        whatsappEnabled && whatsappNumber.trim()
          ? whatsappNumber.trim()
          : undefined,
      isMature,
    });
    setTitle('');
    setDescription('');
    setIsMature(false);
    setError('');
  };

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setCreateListingOpen(false);
      }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] shadow-2xl overflow-hidden my-auto">
        <div className="px-5 py-4 border-b border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
            Post Product / Service Listing
          </h3>
          <button
            type="button"
            onClick={() => setCreateListingOpen(false)}
            className="p-1.5 rounded-lg hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
          <div className="flex gap-2 p-1 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631]">
            <button
              type="button"
              onClick={() => {
                setKind('product');
                setCategory('Mobiles');
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                kind === 'product'
                  ? 'bg-[#0D9D4B] text-white'
                  : 'text-[#064E3B] dark:text-white'
              }`}
            >
              Physical Product
            </button>
            <button
              type="button"
              onClick={() => {
                setKind('service');
                setCategory('Web Development');
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                kind === 'service'
                  ? 'bg-[#0D9D4B] text-white'
                  : 'text-[#064E3B] dark:text-white'
              }`}
            >
              Service Offering
            </button>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              kind === 'product'
                ? 'e.g., Samsung Galaxy S24 Ultra 512GB PTA'
                : 'e.g., Full-Stack React & Next.js Storefront'
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm focus:outline-none focus:border-[#0D9D4B]"
          />

          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe specs, warranty, service scope, and inspection options..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm focus:outline-none focus:border-[#0D9D4B]"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
              >
                {cats.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Price (PKR)</label>
              <input
                type="number"
                value={pricePkr}
                onChange={(e) => setPricePkr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-mono-tabular"
              />
            </div>
          </div>

          {kind === 'product' && (
            <div>
              <label className="block text-xs font-semibold mb-1">Condition</label>
              <select
                value={condition}
                onChange={(e) =>
                  setCondition(
                    e.target.value as
                      | 'Brand New'
                      | 'Like New'
                      | 'Used - Good'
                      | 'Refurbished'
                  )
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
              >
                <option value="Brand New">Brand New</option>
                <option value="Like New">Like New</option>
                <option value="Used - Good">Used - Good</option>
                <option value="Refurbished">Refurbished</option>
              </select>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <select
              value={country}
              onChange={(e) => {
                const c = e.target.value;
                setCountry(c);
                const fc = getCitiesForCountry(c)[0] || '';
                setCity(fc);
                setArea(getAreasForCity(c, fc)[0] || fc);
              }}
              className="px-2.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
            >
              {LOCATION_TREE.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setArea(getAreasForCity(country, e.target.value)[0] || e.target.value);
              }}
              className="px-2.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="px-2.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
            >
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          {/* Image Upload or Sample Preset */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Listing Photo (ImgBB Adapter)</span>
              <label className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9D4B] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload File</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {SAMPLE_MEDIA.map((m) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => setImageUrl(m.url)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium shrink-0 border cursor-pointer ${
                    imageUrl === m.url
                      ? 'border-[#0D9D4B] bg-[#0D9D4B]/10 text-[#0D9D4B]'
                      : 'border-[#D1E7DD] dark:border-[#1E4631]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="Optional Video URL (Cloudflare R2 / MP4)"
            className="w-full px-3.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
          />

          <div className="flex items-center justify-between gap-2 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={whatsappEnabled}
                onChange={(e) => setWhatsappEnabled(e.target.checked)}
                className="accent-[#0D9D4B]"
              />
              <span>Show direct WhatsApp button</span>
            </label>
            {whatsappEnabled && (
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="923001234567"
                className="w-36 px-2.5 py-1.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-mono-tabular"
              />
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#064E3B] dark:text-white cursor-pointer">
            <input
              type="checkbox"
              checked={isMature}
              onChange={(e) => setIsMature(e.target.checked)}
              className="accent-amber-500"
            />
            <span>18+ / Mature or sensitive item (adult wellness, specialized medical)</span>
          </label>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateListingOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-semibold cursor-pointer"
            >
              Publish Listing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CreateRequirementModal() {
  const {
    createRequirementOpen,
    setCreateRequirementOpen,
    createRequirement,
    selectedLocation,
  } = useMetShake();

  const [kind, setKind] = useState<'product' | 'service'>('product');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [budgetPkr, setBudgetPkr] = useState('150000');
  const [urgency, setUrgency] = useState<
    'Urgent (24h)' | 'Within 3 Days' | 'This Week' | 'Flexible'
  >('Within 3 Days');
  const [contactPreference, setContactPreference] = useState<
    'MetChat' | 'MetChat & Phone'
  >('MetChat');
  const [isMature, setIsMature] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!createRequirementOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCreateRequirementOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [createRequirementOpen, setCreateRequirementOpen]);

  if (!createRequirementOpen) return null;

  const cats = (kind === 'product' ? PRODUCT_CATEGORIES : SERVICE_CATEGORIES).filter(
    (c) => c !== 'All'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4 || description.trim().length < 8) {
      setError('Please describe what you need clearly so sellers can quote.');
      return;
    }
    const budget = Number(budgetPkr);
    if (!Number.isFinite(budget) || budget <= 0) {
      setError('Enter a valid target budget in PKR.');
      return;
    }
    createRequirement({
      title: title.trim(),
      description: description.trim(),
      kind,
      category,
      budgetPkr: budget,
      location: selectedLocation,
      images: [],
      urgency,
      contactPreference,
      isMature,
    });
    setTitle('');
    setDescription('');
    setIsMature(false);
    setError('');
  };

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setCreateRequirementOpen(false);
      }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-between">
          <div>
            <h3 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
              Post a Buyer Requirement
            </h3>
            <p className="text-[11px] text-[#064E3B]/65 dark:text-white/75">
              Visible to verified sellers in {selectedLocation.area}, {selectedLocation.city} & beyond
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateRequirementOpen(false)}
            className="p-1.5 rounded-lg hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="flex gap-2 p-1 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631]">
            <button
              type="button"
              onClick={() => {
                setKind('product');
                setCategory('Electronics');
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                kind === 'product'
                  ? 'bg-[#0D9D4B] text-white'
                  : 'text-[#064E3B] dark:text-white'
              }`}
            >
              Need a Product
            </button>
            <button
              type="button"
              onClick={() => {
                setKind('service');
                setCategory('Web Development');
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                kind === 'service'
                  ? 'bg-[#0D9D4B] text-white'
                  : 'text-[#064E3B] dark:text-white'
              }`}
            >
              Need a Service
            </button>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              kind === 'product'
                ? 'e.g., Looking for MacBook Air M2 16GB in Karachi'
                : 'e.g., Need Licensed Plumber for DHA Phase 5 Villa'
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm focus:outline-none focus:border-[#0D9D4B]"
          />

          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share specs, preferred condition, meetup location, and timeline..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm focus:outline-none focus:border-[#0D9D4B]"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
              >
                {cats.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Target Budget (PKR)</label>
              <input
                type="number"
                value={budgetPkr}
                onChange={(e) => setBudgetPkr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-mono-tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Urgency</label>
              <select
                value={urgency}
                onChange={(e) =>
                  setUrgency(
                    e.target.value as
                      | 'Urgent (24h)'
                      | 'Within 3 Days'
                      | 'This Week'
                      | 'Flexible'
                  )
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
              >
                <option value="Urgent (24h)">Urgent (24h)</option>
                <option value="Within 3 Days">Within 3 Days</option>
                <option value="This Week">This Week</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Contact Preference</label>
              <select
                value={contactPreference}
                onChange={(e) =>
                  setContactPreference(
                    e.target.value as 'MetChat' | 'MetChat & Phone'
                  )
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs dark:text-white"
              >
                <option value="MetChat">MetChat</option>
                <option value="MetChat & Phone">MetChat &amp; Phone</option>
              </select>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#064E3B] dark:text-white cursor-pointer">
            <input
              type="checkbox"
              checked={isMature}
              onChange={(e) => setIsMature(e.target.checked)}
              className="accent-amber-500"
            />
            <span>18+ / Mature or sensitive request</span>
          </label>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateRequirementOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-semibold cursor-pointer"
            >
              Post Requirement
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SendOfferModal() {
  const { offerModalRequirement, setOfferModalRequirement, submitOffer } =
    useMetShake();
  const [amountPkr, setAmountPkr] = useState('');
  const [message, setMessage] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('Local meetup or same-day courier');

  useEffect(() => {
    if (offerModalRequirement) {
      setAmountPkr(String(offerModalRequirement.budgetPkr));
      setMessage('');
    }
  }, [offerModalRequirement]);

  useEffect(() => {
    if (!offerModalRequirement) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOfferModalRequirement(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [offerModalRequirement, setOfferModalRequirement]);

  if (!offerModalRequirement) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amountPkr);
    if (!Number.isFinite(amt) || amt <= 0 || !message.trim()) return;
    submitOffer({
      requirementId: offerModalRequirement.id,
      amountPkr: amt,
      message: message.trim(),
      deliveryNote,
    });
  };

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOfferModalRequirement(null);
      }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
            Send Offer / Price Pitch
          </h3>
          <button
            type="button"
            onClick={() => setOfferModalRequirement(null)}
            className="p-1.5 rounded-lg hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="p-3 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631]">
            <p className="text-xs font-bold text-[#064E3B] dark:text-white">
              {offerModalRequirement.title}
            </p>
            <p className="text-xs text-[#0D9D4B] dark:text-[#34D399] font-mono-tabular mt-1">
              Buyer Target: {formatPkr(offerModalRequirement.budgetPkr)}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Your Quoted Price (PKR)
            </label>
            <input
              type="number"
              required
              value={amountPkr}
              onChange={(e) => setAmountPkr(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm font-mono-tabular"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Pitch & Warranty Details
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Explain why your offer is the best fit, availability, and inspection terms..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Delivery / Meetup Terms
            </label>
            <input
              type="text"
              value={deliveryNote}
              onChange={(e) => setDeliveryNote(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOfferModalRequirement(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Offer</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CreatePostModal() {
  const { createPostOpen, setCreatePostOpen, createSocialPost } = useMetShake();
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [feeling, setFeeling] = useState('');
  const [privacy, setPrivacy] = useState<'Public' | 'Friends' | 'Local Area'>('Public');
  const [isMature, setIsMature] = useState(false);

  useEffect(() => {
    if (!createPostOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCreatePostOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [createPostOpen, setCreatePostOpen]);

  if (!createPostOpen) return null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await imgbbAdapter.uploadImageFile(file);
    setImage(res.url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !image && !videoUrl) return;
    createSocialPost({
      text: text.trim(),
      image: image || undefined,
      videoUrl: videoUrl.trim() || undefined,
      feeling: feeling || undefined,
      privacy,
      isMature,
    });
    setText('');
    setImage('');
    setVideoUrl('');
    setFeeling('');
    setIsMature(false);
  };

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setCreatePostOpen(false);
      }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#D1E7DD] dark:border-[#1E4631] flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
            Create Social Post
          </h3>
          <button
            type="button"
            onClick={() => setCreatePostOpen(false)}
            className="p-1.5 rounded-lg hover:bg-[#F2F8F5] dark:hover:bg-[#091C12] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="flex items-center gap-2">
            <select
              value={privacy}
              onChange={(e) =>
                setPrivacy(e.target.value as 'Public' | 'Friends' | 'Local Area')
              }
              className="px-3 py-1.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold"
            >
              <option value="Public">Public</option>
              <option value="Friends">Friends</option>
              <option value="Local Area">Local Area</option>
            </select>

            <select
              value={feeling}
              onChange={(e) => setFeeling(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold"
            >
              <option value="">Feeling / Activity (optional)</option>
              <option value="grateful">Feeling grateful</option>
              <option value="excited">Feeling excited</option>
              <option value="inspired">Feeling inspired</option>
              <option value="closing deals">Closing deals</option>
            </select>
          </div>

          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share a deal update, neighborhood tip, or product launch..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm focus:outline-none focus:border-[#0D9D4B]"
          />

          {image && (
            <div className="relative rounded-xl overflow-hidden aspect-video border border-[#D1E7DD] dark:border-[#1E4631]">
              <SmartImage src={image} alt="Post preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setImage('')}
                className="absolute top-2 right-2 p-1 rounded-full bg-black/70 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-semibold cursor-pointer">
              <ImageIcon className="w-4 h-4 text-[#0D9D4B]" />
              <span>Add Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() => setImage(IMG_SHOWROOM)}
              className="px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-medium cursor-pointer"
            >
              Use Showroom Sample
            </button>
          </div>

          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="Optional Video URL (e.g. Cloudflare R2 link)"
            className="w-full px-3.5 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
          />

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#064E3B] dark:text-white cursor-pointer">
            <input
              type="checkbox"
              checked={isMature}
              onChange={(e) => setIsMature(e.target.checked)}
              className="accent-amber-500"
            />
            <span>Mark as 18+ / Sensitive Content</span>
          </label>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreatePostOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0D9D4B] hover:bg-[#0B8740] text-white text-xs font-semibold cursor-pointer"
            >
              Publish Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function StoryModals() {
  const {
    activeStoryId,
    setActiveStoryId,
    stories,
    activeRole,
    currentUser,
    usersById,
    markStoryViewed,
    createStoryOpen,
    setCreateStoryOpen,
    createStory,
  } = useMetShake();

  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState(IMG_IPHONE);
  const [progress, setProgress] = useState(0);

  const visibleStories = currentUser
    ? getStoriesForRole(activeRole, stories, currentUser.id)
    : [];
  const currentIdx = visibleStories.findIndex((s) => s.id === activeStoryId);
  const activeStory = currentIdx >= 0 ? visibleStories[currentIdx] : null;

  useEffect(() => {
    if (!activeStory) return;
    markStoryViewed(activeStory.id);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          if (currentIdx < visibleStories.length - 1) {
            setActiveStoryId(visibleStories[currentIdx + 1].id);
          } else {
            setActiveStoryId(null);
          }
          return 0;
        }
        return p + 5;
      });
    }, 220);
    return () => clearInterval(interval);
  }, [activeStory?.id]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await imgbbAdapter.uploadImageFile(file);
    setMediaUrl(res.url);
  };

  useEffect(() => {
    if (!activeStory && !createStoryOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveStoryId(null);
        setCreateStoryOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeStory, createStoryOpen, setActiveStoryId, setCreateStoryOpen]);

  return (
    <>
      {activeStory && (
        <div
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setActiveStoryId(null);
          }}
          className="fixed inset-0 z-[90] bg-black/90 flex items-center justify-center p-4"
        >
          <div className="relative w-full max-w-sm aspect-[9/16] rounded-2xl overflow-hidden bg-[#091C12] border border-white/15 shadow-2xl">
            {/* Progress bar */}
            <div className="absolute top-3 left-3 right-3 z-20 flex gap-1">
              {visibleStories.map((s, idx) => (
                <div
                  key={s.id}
                  className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden"
                >
                  <div
                    className="h-full bg-[#34D399] transition-all duration-150"
                    style={{
                      width:
                        idx < currentIdx
                          ? '100%'
                          : idx === currentIdx
                          ? `${progress}%`
                          : '0%',
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="absolute top-6 left-3 right-3 z-20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Avatar user={usersById[activeStory.authorId]} size="sm" />
                <span className="text-xs font-bold text-white">
                  {usersById[activeStory.authorId]?.fullName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveStoryId(null)}
                className="p-1.5 rounded-full bg-black/50 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <SmartImage
              src={activeStory.mediaUrl}
              alt={activeStory.caption}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />

            <p className="absolute bottom-5 left-4 right-4 text-sm font-medium text-white z-20">
              {activeStory.caption}
            </p>

            {currentIdx > 0 && (
              <button
                type="button"
                onClick={() =>
                  setActiveStoryId(visibleStories[currentIdx - 1].id)
                }
                className="absolute left-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/50 text-white cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {currentIdx < visibleStories.length - 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveStoryId(visibleStories[currentIdx + 1].id)
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/50 text-white cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {createStoryOpen && (
        <div
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCreateStoryOpen(false);
          }}
          className="fixed inset-0 z-[85] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
                Add to Story
              </h3>
              <button
                type="button"
                onClick={() => setCreateStoryOpen(false)}
                className="p-1.5 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#D1E7DD] dark:border-[#1E4631]">
              <SmartImage src={mediaUrl} alt="Story preview" className="w-full h-full object-cover" />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <label className="px-3 py-1.5 rounded-lg bg-[#0D9D4B]/10 text-[#0D9D4B] text-xs font-semibold shrink-0 cursor-pointer">
                Upload Photo
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
              {SAMPLE_MEDIA.slice(0, 4).map((m) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => setMediaUrl(m.url)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#F2F8F5] dark:bg-[#091C12] text-xs shrink-0 cursor-pointer"
                >
                  {m.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a short story caption..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateStoryOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  createStory({
                    mediaUrl,
                    caption: caption.trim() || 'New MetShake update!',
                  });
                  setCaption('');
                }}
                className="px-5 py-2 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer"
              >
                Share Story
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function QuickBoostModal() {
  const { boostTarget, setBoostTarget, createCampaign, selectedLocation } =
    useMetShake();
  const [name, setName] = useState('');
  const [budgetPkr, setBudgetPkr] = useState('5000');
  const [durationDays, setDurationDays] = useState('5');
  const [audience, setAudience] = useState<'Buyers' | 'Sellers' | 'All Local Users'>('Buyers');

  useEffect(() => {
    if (boostTarget) {
      setName(`Boost: ${boostTarget.title.slice(0, 32)}`);
    }
  }, [boostTarget]);

  useEffect(() => {
    if (!boostTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBoostTarget(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [boostTarget, setBoostTarget]);

  if (!boostTarget) return null;

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setBoostTarget(null);
      }}
      className="fixed inset-0 z-[85] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#102A1D] border border-[#D1E7DD] dark:border-[#1E4631] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#0D9D4B]" />
            <h3 className="font-display font-bold text-base text-[#064E3B] dark:text-white">
              Boost on MetShake Ads
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setBoostTarget(null)}
            className="p-1.5 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-[#064E3B]/75 dark:text-white/85 bg-[#F2F8F5] dark:bg-[#091C12] p-3 rounded-xl">
          Demo Mode: Payment and ad activation are simulated locally until a live payment gateway is connected.
        </p>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-sm"
          placeholder="Campaign Name"
        />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Budget (PKR)</label>
            <input
              type="number"
              value={budgetPkr}
              onChange={(e) => setBudgetPkr(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-mono-tabular"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Duration (Days)</label>
            <input
              type="number"
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs font-mono-tabular"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Target Audience</label>
          <select
            value={audience}
            onChange={(e) =>
              setAudience(
                e.target.value as 'Buyers' | 'Sellers' | 'All Local Users'
              )
            }
            className="w-full px-3 py-2 rounded-xl bg-[#F2F8F5] dark:bg-[#091C12] border border-[#D1E7DD] dark:border-[#1E4631] text-xs"
          >
            <option value="Buyers">Buyers</option>
            <option value="Sellers">Sellers</option>
            <option value="All Local Users">All Local Users</option>
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => setBoostTarget(null)}
            className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              createCampaign({
                name: name.trim() || 'Boosted Deal',
                targetType: boostTarget.type,
                targetId: boostTarget.id,
                targetTitle: boostTarget.title,
                budgetPkr: Math.max(500, Number(budgetPkr) || 5000),
                targetCountry: selectedLocation.country,
                targetCity: selectedLocation.city,
                targetAudience: audience,
                durationDays: Math.max(1, Number(durationDays) || 5),
              })
            }
            className="px-5 py-2.5 rounded-xl bg-[#0D9D4B] text-white text-xs font-semibold cursor-pointer"
          >
            Launch Demo Campaign
          </button>
        </div>
      </div>
    </div>
  );
}
