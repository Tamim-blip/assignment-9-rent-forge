"use client";

import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  HardHat,
  Music,
  Sparkles,
  Tractor,
  Tv,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";

import { buttonVariants } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

const AUTOPLAY_DELAY = 6000;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/70 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy";

type HeroSlide = {
  image: string;
  alt: string;
  eyebrow: string;
  icon: LucideIcon;
  title: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
};


const SLIDES: HeroSlide[] = [
  {
    image: "/banner-images/construction.avif",
    alt: "Yellow excavator working on a rocky construction site beneath snow-capped mountains",
    eyebrow: "Construction Equipment Rental",
    icon: HardHat,
    title: "Build bigger. Rent smarter.",
    description:
      "Get access to reliable excavators, compactors, and heavy machinery without the cost of ownership. Find the right equipment for your next project.",
    primaryCta: { label: "Explore Construction Equipment", href: "/equipment?category=construction" },
    secondaryCta: { label: "Get a Rental Quote", href: "/contact" },
  },
  {
    image: "/banner-images/cleaning.jpeg",
    alt: "Industrial floor scrubber cleaning a warehouse floor",
    eyebrow: "Professional Cleaning Equipment",
    icon: Sparkles,
    title: "Professional cleaning starts here.",
    description:
      "Rent industrial scrubbers, powerful vacuums, and pressure washers for any cleaning job. Get the equipment you need, exactly when you need it.",
    primaryCta: { label: "Explore Cleaning Equipment", href: "/equipment?category=cleaning" },
    secondaryCta: { label: "Find the Right Equipment", href: "/contact" },
  },
  {
    image: "/banner-images/egriculture.jpg",
    alt: "Tractor and grape harvester working a vineyard at sunset",
    eyebrow: "Agricultural Equipment Rental",
    icon: Tractor,
    title: "Grow more with the right equipment.",
    description:
      "Make every season more productive with access to reliable tractors, harvesters, and farming machinery. Rent equipment without the long-term investment.",
    primaryCta: { label: "Explore Farm Equipment", href: "/equipment?category=agriculture" },
    secondaryCta: { label: "Get Rental Assistance", href: "/contact" },
  },
  {
    image: "/banner-images/electronics.jpg",
    alt: "Home appliances including a refrigerator, air conditioner, television, and microwave",
    eyebrow: "Home & Electronics Rental",
    icon: Tv,
    title: "Everything you need, without buying it.",
    description:
      "From refrigerators and air conditioners to televisions and essential appliances, find affordable rental options for your home or workplace.",
    primaryCta: { label: "Explore Home & Electronics", href: "/equipment?category=electronics" },
    secondaryCta: { label: "Explore Rental Options", href: "/contact" },
  },
  {
    image: "/banner-images/live-2.webp",
    alt: "Live event production with stage lighting, sound mixing console, and camera crew",
    eyebrow: "Event & Production Equipment",
    icon: Music,
    title: "Bring your next event to life.",
    description:
      "Find professional sound systems, stage lighting, cameras, and event production equipment. Get everything you need to create an unforgettable experience.",
    primaryCta: { label: "Explore Event Equipment", href: "/equipment?category=events" },
    secondaryCta: { label: "Plan Your Rental", href: "/contact" },
  },
];


function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onStoreChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onStoreChange);
      return () => query.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

export default function HeroBanner() {
  const [api, setApi] = useState<CarouselApi>();
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  const current = useSyncExternalStore(
    useCallback(
      (onStoreChange) => {
        if (!api) return () => {};

        api.on("select", onStoreChange);
        api.on("reInit", onStoreChange);

        return () => {
          api.off("select", onStoreChange);
          api.off("reInit", onStoreChange);
        };
      },
      [api]
    ),
    () => api?.selectedScrollSnap() ?? 0,
    () => 0
  );

  useEffect(() => {
    if (!api || isPaused || prefersReducedMotion) return;

    const interval = window.setInterval(
      () => api.scrollNext(),
      AUTOPLAY_DELAY
    );

    return () => window.clearInterval(interval);
  }, [api, current, isPaused, prefersReducedMotion]);

  const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsPaused(false);
    }
  };

  return (
    <section
      aria-label="Featured equipment categories"
      className="relative w-full overflow-hidden bg-brand-navy"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={handleBlur}
    >
      <Carousel
        setApi={setApi}
        aria-label="Featured equipment categories"
        aria-live={isPaused ? "polite" : "off"}
        opts={{ loop: true, duration: prefersReducedMotion ? 0 : 32 }}
        className="w-full"
      >
        <CarouselContent className="ml-0">
          {SLIDES.map((slide, index) => {
            const active = index === current;
            const Icon = slide.icon;

            return (
              <CarouselItem
                key={slide.image}
                aria-label={`${index + 1} of ${SLIDES.length}`}
                inert={!active}
                className="basis-full pl-0"
              >
                <div className="relative h-[calc(100svh-4rem)] min-h-[560px] w-full overflow-hidden">
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    priority={index === 0}
                    sizes="100vw"
                    className={cn(
                      "object-cover transition-transform ease-out motion-reduce:transform-none motion-reduce:transition-none",
                      prefersReducedMotion
                        ? "scale-100"
                        : active
                          ? "scale-[1.05] duration-[7000ms]"
                          : "scale-100 duration-700"
                    )}
                  />

                  <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/80 to-brand-navy/20 sm:to-brand-navy/0" />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/80 via-transparent to-brand-navy/20" />

                  <div className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-4 pb-16 sm:px-6 lg:px-8">
                    <div
                      className={cn(
                        "max-w-2xl transition-all duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
                        active
                          ? "translate-y-0 opacity-100"
                          : "translate-y-4 opacity-0"
                      )}
                    >
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[0.7rem] font-semibold tracking-[0.18em] text-white uppercase backdrop-blur">
                        <Icon
                          className="size-3.5 text-brand-orange"
                          aria-hidden="true"
                        />
                        {slide.eyebrow}
                      </span>

                      <h2 className="mt-5 text-4xl leading-[1.05] font-extrabold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
                        {slide.title}
                      </h2>

                      <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-white/80 sm:text-lg">
                        {slide.description}
                      </p>

                      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                        <Link
                          href={slide.primaryCta.href}
                          className={cn(
                            buttonVariants(),
                            "group/cta h-11 gap-2 rounded-lg bg-brand-orange px-5 text-sm font-semibold text-white shadow-lg shadow-brand-orange/25 hover:bg-brand-orange/90",
                            focusRing
                          )}
                        >
                          {slide.primaryCta.label}
                          <ArrowRight
                            className="size-4 transition-transform group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
                            aria-hidden="true"
                          />
                        </Link>

                        <Link
                          href={slide.secondaryCta.href}
                          className={cn(
                            buttonVariants({ variant: "outline" }),
                            "h-11 rounded-lg border-white/30 bg-white/5 px-5 text-sm font-semibold text-white backdrop-blur hover:bg-white/15 hover:text-white",
                            focusRing
                          )}
                        >
                          {slide.secondaryCta.label}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>

        <CarouselPrevious
          variant="outline"
          size="icon"
          className={cn(
            "left-3 z-20 hidden size-11 rounded-full border-white/25 bg-brand-navy/60 text-white shadow-lg backdrop-blur-md hover:border-brand-orange hover:bg-brand-orange hover:text-white sm:left-5 md:inline-flex lg:left-8",
            focusRing
          )}
        />
        <CarouselNext
          variant="outline"
          size="icon"
          className={cn(
            "right-3 z-20 hidden size-11 rounded-full border-white/25 bg-brand-navy/60 text-white shadow-lg backdrop-blur-md hover:border-brand-orange hover:bg-brand-orange hover:text-white sm:right-5 md:inline-flex lg:right-8",
            focusRing
          )}
        />

        <div className="absolute inset-x-0 bottom-5 z-20 flex items-center justify-center gap-0.5 sm:bottom-7">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.image}
              type="button"
              onClick={() => api?.scrollTo(index)}
              aria-label={`Go to slide ${index + 1}: ${slide.eyebrow}`}
              aria-current={index === current ? "true" : undefined}
              className={cn(
                "group flex h-8 items-center rounded-full px-1",
                focusRing
              )}
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none",
                  index === current
                    ? "w-8 bg-brand-orange"
                    : "w-2.5 bg-white/50 group-hover:bg-white/80"
                )}
              />
            </button>
          ))}
        </div>
      </Carousel>
    </section>
  );
}
