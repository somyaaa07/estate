'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Marcellus } from 'next/font/google';
import {
  ArrowRight,
  ArrowUpRight,
  Bath,
  BedDouble,
  Camera,
  ImageOff,
  MapPin,
  Ruler,
  SearchX,
} from 'lucide-react';

const marcellus = Marcellus({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
});

const TYPE_BADGE = {
  buy: 'bg-[#000000] text-[#F5D77A]',
  sell: 'bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-[#000000]',
  rent: 'bg-[#FAF9F6] text-[#000000]',
};

/* Price in words (Indian system):
   12500000 -> "1.25 Crore", 4500000 -> "45 Lakh", 25000 -> "25 Thousand" */
const formatPriceShort = (n) => {
  const trim = (x) => Number(x.toFixed(2)).toString();
  if (n >= 1e7) return `${trim(n / 1e7)} Crore`;
  if (n >= 1e5) return `${trim(n / 1e5)} Lakh`;
  if (n >= 1e3) return `${trim(n / 1e3)} Thousand`;
  return String(n);
};

const formatPrice = (price) => {
  const n = Number(price);
  return Number.isFinite(n) && price !== '' && price !== null
    ? `₹${formatPriceShort(n)}`
    : price;
};

/* ---------------------------------------------------------------
   CARD
---------------------------------------------------------------- */
function Card({ property, index, reduce }) {
  const image = property.images?.[0]?.url;
  const stats = [
    property.bedrooms && { icon: BedDouble, text: `${property.bedrooms} Beds` },
    property.bathrooms && { icon: Bath, text: `${property.bathrooms} Baths` },
    property.area && { icon: Ruler, text: `${property.area} sqft` },
  ].filter(Boolean);

  return  (
      <motion.li
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: 'easeOut' }}
      className="list-none"
    >
      <Link
        href={`/properties/${property.id}`}
        className="group block overflow-hidden rounded-[22px] border border-[#000000]/10 bg-[#faf9f6] p-2 transition duration-500 hover:-translate-y-1.5 hover:border-[#D4AF37] hover:shadow-[0_24px_50px_-20px_rgba(0,0,0,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
      >
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#000000]">
          {image ? (
            <img
              src={image}
              alt={property.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#FAF9F6]/40">
              <ImageOff size={30} strokeWidth={1.4} />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

          <span
            aria-hidden="true"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#000000] transition duration-300 group-hover:bg-gradient-to-br group-hover:from-[#D4AF37] group-hover:to-[#F5D77A]"
          >
            <ArrowUpRight
              size={18}
              className="transition-transform duration-300 group-hover:rotate-45"
            />
          </span>

          <div className="absolute inset-x-0 bottom-0 p-5 text-center">
            <h3
              className={`${marcellus.className} line-clamp-2 text-[26px] leading-tight text-white`}
            >
              {property.title}
            </h3>

            {property.builder_name && (
              <>
                <span className="mx-auto my-3 block h-px w-10 bg-[#D4AF37] transition-all duration-500 group-hover:w-24" />
                <p className="truncate text-xs uppercase tracking-[0.25em] text-[#F5D77A]">
                By  {property.builder_name}
                </p>
              </>
            )}
          </div>
        </div>
      </Link>
    </motion.li>
  );
}

/* ---------------------------------------------------------------
   SKELETON
---------------------------------------------------------------- */
const SkeletonCard = () => (
  <li className="list-none animate-pulse overflow-hidden rounded-[22px] border border-[#000000]/10 bg-[#faf9f6] p-2.5">
    <div className="aspect-[4/3] rounded-2xl bg-[#52685B]/15" />
    <div className="space-y-3 px-3.5 pb-4 pt-5">
      <div className="h-5 w-3/4 rounded-full bg-[#52685B]/15" />
      <div className="h-4 w-1/2 rounded-full bg-[#52685B]/10" />
      <div className="h-7 w-2/5 rounded-full bg-[#52685B]/15" />
    </div>
  </li>
);

/* ---------------------------------------------------------------
   MAIN
---------------------------------------------------------------- */
export default function PropertiesList({
  type,
  heading = 'Exclusive Projects',
  subheading = 'Premium Properties. Prime Locations. Smart Investments.',
  limit = 4,
  viewAllHref,
}) {
  const reduce = useReducedMotion();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(false);

    const url = type
      ? `/api/properties?type=${type}&status=active`
      : `/api/properties?status=active`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (ignore) return;
        const list = Array.isArray(data) ? data : [];
        const newest = [...list]
          .sort((a, b) => {
            if (a.created_at && b.created_at) {
              return new Date(b.created_at) - new Date(a.created_at);
            }
            return b.id - a.id;
          })
          .slice(0, limit);
        setProperties(newest);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Fetch error:', err);
        if (ignore) return;
        setError(true);
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [type, limit]);

  const href = viewAllHref || (type ? `/properties?type=${type}` : '/properties');

  return (
    <section
      aria-labelledby="properties-list-title"
      className="w-full bg-[#f3f0E8] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1300px] px-5 sm:px-8 lg:px-10">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <h2
              id="properties-list-title"
              className={`${marcellus.className} text-[34px] leading-tight text-[#000000] sm:text-[42px] lg:text-[48px]`}
            >
              {heading}
            </h2>
            {subheading && (
              <p className="mt-3 text-[15px] leading-relaxed text-[#52685B]">
                {subheading}
              </p>
            )}
          </div>

          <Link
            href={href}
            className="group inline-flex w-fit items-center gap-3 rounded-full border border-[#000000]/20 bg-[#faf9f6] py-2 pl-5 pr-2 text-sm text-[#000000] transition hover:border-[#D4AF37] hover:shadow-[0_8px_24px_rgba(212,175,55,0.3)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
          >
            View all properties
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#000000] text-[#FFCD39] transition group-hover:bg-gradient-to-br group-hover:from-[#E2A10D] group-hover:to-[#FFCD39] group-hover:text-[#000000]">
              <ArrowRight size={14} className="transition-transform duration-300 group-hover:-rotate-45" />
            </span>
          </Link>
        </div>

        {/* Content */}
        {loading ? (
          <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
            {Array.from({ length: limit }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </ul>
        ) : error || !properties.length ? (
          <div className="mt-10 flex flex-col items-center rounded-3xl border border-[#000000]/10 bg-[#faf9f6] px-6 py-16 text-center lg:mt-12">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f3f0E8] text-[#B8902F]">
              <SearchX size={28} strokeWidth={1.3} aria-hidden="true" />
            </span>
            <p className={`${marcellus.className} mt-5 text-2xl text-[#000000]`}>
              {error ? 'Could not load properties' : 'No properties listed yet'}
            </p>
            <p className="mt-2 max-w-sm text-sm text-[#52685B]">
              {error
                ? 'Check your connection and refresh the page.'
                : 'New listings are added regularly. Please check back soon.'}
            </p>
          </div>
        ) : (
          <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
            {properties.map((property, i) => (
              <Card key={property.id} property={property} index={i} reduce={reduce} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}