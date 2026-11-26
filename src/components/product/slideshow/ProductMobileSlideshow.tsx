'use client';

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Pagination } from "swiper/modules";
import { resolveProductImage } from "@/utils";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/pagination";
import "./slideshow.css";

interface Props {
  images: string[];
  title: string;
  className?: string;
}

export const ProductMobileSlideshow = ({ images, title, className }: Props) => {
  const galleryImages = images.length > 0 ? images : [""];

  return (
    <div className={className}>
      <Swiper
        style={
          {
            "--swiper-pagination-color": "#111111",
          } as React.CSSProperties
        }
        pagination={{ clickable: true }}
        modules={[FreeMode, Pagination]}
        className="w-full rounded-xl bg-neutral-50 border border-neutral-100"
      >
        {galleryImages.map((image, idx) => (
          <SwiperSlide key={`${image}-${idx}`}>
            <div className="relative w-full aspect-[4/5] max-h-[460px] bg-neutral-50">
              <Image
                fill
                sizes="100vw"
                src={resolveProductImage(image)}
                alt={title}
                className="object-contain p-2"
                priority={idx === 0}
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};
