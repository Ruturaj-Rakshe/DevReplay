"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { EffectCards, Virtual } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-cards";
import "swiper/css/virtual";

type Skiper48Props<T> = {
  items: T[];
  getKey: (item: T) => string | number;
  renderCard: (item: T, active: boolean) => ReactNode;
};

const modules = [EffectCards, Virtual];

export function Skiper48<T>({ items, getKey, renderCard }: Skiper48Props<T>) {
  const swiper = useRef<SwiperInstance | null>(null);
  const [active, setActive] = useState(0);
  const reducedMotion = useReducedMotion();

  return (
    <section className="session-deck" aria-label="Session cards" aria-roledescription="carousel">
      <Swiper
        className="session-card-stack"
        effect={reducedMotion ? "slide" : "cards"}
        cardsEffect={{ perSlideOffset: 8, perSlideRotate: 3, slideShadows: false }}
        speed={reducedMotion ? 0 : 440}
        grabCursor
        modules={modules}
        virtual={items.length > 12 ? { addSlidesBefore: 4, addSlidesAfter: 4 } : false}
        onSwiper={(instance) => { swiper.current = instance; }}
        onSlideChange={(instance) => setActive(instance.activeIndex)}
      >
        {items.map((item, index) => (
          <SwiperSlide key={getKey(item)} virtualIndex={index}>
            <div className="h-full" inert={index !== active}>
              {renderCard(item, index === active)}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {items.length > 1 && (
        <div className="session-deck-controls">
          <button type="button" aria-label="Previous session" disabled={active === 0}
            onClick={() => swiper.current?.slidePrev()}>
            <ChevronLeft size={20} />
          </button>
          <span className="tabular-nums" aria-live="polite">{active + 1} / {items.length}</span>
          <button type="button" aria-label="Next session" disabled={active >= items.length - 1}
            onClick={() => swiper.current?.slideNext()}>
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </section>
  );
}

/**
 * Skiper 48 Carousel_002 — React + Swiper
 * Built with Swiper.js — https://swiperjs.com/
 * Original component by Skiper UI and @gurvinder-singh02 — https://gxuri.me
 */
