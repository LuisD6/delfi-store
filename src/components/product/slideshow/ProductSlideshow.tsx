'use client';

import { useState } from "react";
import { Swiper as SwiperObject } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Navigation, Thumbs } from "swiper/modules";
import Image from "next/image";
import { resolveProductImage } from "@/utils";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "./slideshow.css";

interface Props {
  images: string[];
  title: string;
  className?: string;
}

export const ProductSlideshow = ({ images, title, className }: Props) => {
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperObject>();
  const galleryImages = images.length > 0 ? images : [""];

  return (
    <div className={className}>
      <Swiper
        style={
          {
            "--swiper-navigation-color": "#111111",
            "--swiper-pagination-color": "#111111",
          } as React.CSSProperties
        }
        spaceBetween={10}
        navigation={galleryImages.length > 1}
        thumbs={{
          swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
        }}
        modules={[FreeMode, Navigation, Thumbs]}
        className="rounded-xl bg-neutral-50 border border-neutral-100"
      >
        {galleryImages.map((image, idx) => (
          <SwiperSlide key={`${image}-${idx}`}>
            <div className="relative w-full aspect-[4/5] max-h-[560px] bg-neutral-50">
              <Image
                fill
                sizes="(min-width: 768px) 55vw, 100vw"
                src={resolveProductImage(image)}
                alt={title}
                className="object-contain p-3"
                priority={idx === 0}
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {galleryImages.length > 1 && (
        <Swiper
          onSwiper={setThumbsSwiper}
          spaceBetween={10}
          slidesPerView={4}
          freeMode={true}
          watchSlidesProgress={true}
          modules={[FreeMode, Navigation, Thumbs]}
          className="mySwiper"
        >
          {galleryImages.map((image, idx) => (
            <SwiperSlide key={`thumb-${image}-${idx}`}>
              <div className="relative w-full aspect-square bg-neutral-50">
                <Image
                  fill
                  sizes="120px"
                  src={resolveProductImage(image)}
                  alt={`${title} vista ${idx + 1}`}
                  className="object-contain p-1"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </div>
  );
};
