"use client";

import Image from "next/image";
import Link from "next/link";

interface CategoryCardProps {
  name: string;
  image: string;
  href: string;
  className?: string;
  imageClassName?: string;
}

export default function CategoryCard({
  name,
  image,
  href,
  className = "",
  imageClassName = "aspect-square",
}: CategoryCardProps) {
  return (
    <Link href={href} className={`block ${className}`}>
      <div className="group h-full bg-white rounded-card overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300">
        <div className={`relative overflow-hidden ${imageClassName}`}>
          <div className="absolute inset-4">
            <Image
              src={image}
              alt={name}
              className="object-contain group-hover:scale-105 transition-transform duration-300"
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          </div>
        </div>
        <div className="p-4 text-center">
          <h3 className="font-semibold text-brand-black text-base leading-tight">
            {name}
          </h3>
        </div>
      </div>
    </Link>
  );
}
