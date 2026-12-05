"use client";

import React, { useEffect, useLayoutEffect, useState, useRef, useMemo } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Profile } from "@/types";
import { Icon } from "@iconify-icon/react";
// import LeaveMark from "./LeaveMark";
import LiveStatus from "./LiveStatus";
import HomeQuote from "./HomeQuote";
import { formatGithubLinks } from "@/lib/github-link-formatter";

// Memoized component to prevent dangerouslySetInnerHTML overwrite on every re-render
// (Hero re-renders every 500ms from cursorVisible blink, which would wipe hljs highlights)
// Dynamically loads highlight.js (~900 KB) ONLY if <pre><code> blocks actually exist in Hero
const HeroDescriptionContent = React.memo(({ html }: { html: string }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      if (cancelled || !ref.current) return;

      formatGithubLinks(ref.current);

      const blocks = ref.current.querySelectorAll("pre code");
      if (blocks.length === 0) return;

      const [{ default: hljs }] = await Promise.all([
        import("highlight.js"),
        import("highlight.js/styles/night-owl.css"),
      ]);
      if (cancelled) return;

      blocks.forEach((block) => {
        block.removeAttribute("data-highlighted");
        hljs.highlightElement(block as HTMLElement);
      });
    }, 10);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [html]);

  return (
    <div
      ref={ref}
      suppressHydrationWarning={true}
      className="prose prose-neutral dark:prose-invert prose-sm md:prose-base max-w-none text-left prose-headings:font-black prose-headings:text-black dark:prose-headings:text-white prose-img:rounded-lg [&_div.callout]:flex [&_div.callout]:my-4 [&_div.callout]:items-start [&_div.callout]:border-l-0 [&_div.callout]:border-neutral-300 [&_div.callout]:dark:border-neutral-700 [&_div.callout]:relative [&_div.callout]:pl-4 [&_div.callout]:py-1 [&_div.callout]:text-xs [&_div.callout]:md:text-sm [&_div.callout]:text-neutral-400 [&_div.callout]:dark:text-neutral-500 [&_div.callout]:not-italic"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});
HeroDescriptionContent.displayName = "HeroDescriptionContent";

type Decoration = {
  src: string;
  position: string;
  size: string;
  hoverEffect?: string;
  animation?: string;
  slideFrom?: string;
  delay?: string;
};

type ConfigItem = {
  static: Decoration[];
  hoverOnly: Decoration[];
};

const DECORATIONS_CONFIG: Record<number, ConfigItem> = {
  0: {
    static: [
      {
        src: "/decorations/deco4-1.png",
        position: "md:-top-[3px] top-[10px] left-[15px] md:left-[5px]",
        size: "w-12",
        hoverEffect: "scale-110 -rotate-12 translate-x-2",
      },
      {
        src: "/decorations/deco4-1.png",
        position: "md:-top-[-240px] top-[310px] left-[280px] md:left-[210px]",
        size: "w-8",
        hoverEffect: "scale-110 translate-x-2",
      },
    ],
    hoverOnly: [
      {
        src: "/decorations/deco4-hover.png",
        position: "md:-top-[-120px] top-[150px] left-[70px] md:left-[160px]",
        size: "w-6",
        animation: "scale-110",
        slideFrom: "translate-y-5",
      },
    ],
  },
  1: {
    static: [
      {
        src: "/decorations/deco5-1.png",
        position: "-bottom-[-85px] right-[30px]",
        size: "w-10",
        hoverEffect: "rotate-15",
      },
      {
        src: "/decorations/deco5-2.png",
        position: "-top-[-10px] left-[20px]",
        size: "w-10",
        hoverEffect: "scale-105 rotate-8",
      },
    ],
    hoverOnly: [
      {
        src: "/decorations/deco5-hover.png",
        position: "-top-[25px] right-[0px] rotate-16",
        size: "w-20",
        hoverEffect: "rotate-15",
        slideFrom: "translate-x-10",
      },
    ],
  },
  2: {
    static: [
      {
        src: "/decorations/deco6-2.png",
        position: "md:-top-[-190px] top-[300px] left-[30px] md:left-[20px]",
        size: "w-18",
        hoverEffect: "scale-105 rotate-8",
        // hoverEffect: "rotate-[120deg] transition-transform duration-700 custom-bounce",
      },
      {
        src: "/decorations/deco6-1.png",
        position: "md:-bottom-[-100px] -bottom-[-120px] right-[30px] md:right-[2px]",
        size: "w-16",
        hoverEffect: "rotate-[-20deg] transition-transform duration-700 custom-bounce",
      },
      {
        src: "/decorations/deco6-1.png",
        position: "md:-bottom-[-20px] bottom-[20px] right-[3px] md:right-[-12px] rotate-180",
        size: "w-16",
        hoverEffect: "rotate-[200deg] transition-transform duration-700 custom-bounce",
      },
    ],
    hoverOnly: [
      {
        src: "/decorations/deco6-hover.png",
        position: "md:-top-[50px]  top-[-10px] right-[20px] md:right-[20px]",
        size: "w-25",
        animation: "",
        slideFrom: "-translate-y-10",
      },
    ],
  },
  3: {
    static: [
      {
        src: "/decorations/deco7-1.png",
        position: "top-[20px] right-[10px] -rotate-16",
        size: "w-10",
        hoverEffect: "scale-105",
      },
    ],
    hoverOnly: [
      {
        src: "/decorations/deco7-2.png",
        position: "md:top-[-48px] top-[-50px] left:-[60px] md:left-[-20px] -rotate-4",
        size: "w-18",
        hoverEffect: "scale-125 rotate-110",
        slideFrom: "translate-y-2",
        delay: "delay-0",
      },
    ],
  },
  4: {
    static: [
      {
        src: "/decorations/deco8-1.png",
        position: "md:bottom-[50px] bottom-[90px] left-[60px] md:left-[70px] -rotate-16",
        size: "w-4",
        hoverEffect: "scale-115 rotate-80",
      },
      {
        src: "/decorations/deco8-1.png",
        position: "md:top-[240px] bottom-[120px] right-[80px] md:right-[70px] -rotate-16",
        size: "w-4",
        hoverEffect: "scale-105 rotate-8",
      },
    ],
    hoverOnly: [
      {
        src: "/decorations/deco8-hover.png",
        position: "md:top-[-75px] top-[-20px] right-[20px] md:left-[120px] -rotate-4",
        size: "w-35",
        hoverEffect: "scale-125 rotate-110",
        slideFrom: "translate-x-10",
        delay: "delay-0",
      },
    ],
  },
  5: {
    static: [
      {
        src: "/decorations/deco9-1.png",
        position: "md:bottom-[50px] bottom-[70px] left-[100px]  md:left-[70px] -rotate-16",
        size: "w-6",
        hoverEffect: "scale-115 rotate-80",
      },

      {
        src: "/decorations/deco9-1.png",
        position: "md:top-[60px] top-[90px] right-[140px] md:right-[85px] -rotate-16",
        size: "w-10",
        hoverEffect: "scale-105 rotate-8",
      },
    ],
    hoverOnly: [
      {
        src: "/decorations/deco9-hover.png",
        position: "md:top-[30px] top-[10px] left:-[60px] md:left-[-35px] -rotate-4",
        size: "w-16",
        hoverEffect: "scale-125 rotate-110",
        slideFrom: "translate-y-2",
        delay: "delay-0",
      },
    ],
  },
  6: {
    static: [
      {
        src: "/decorations/deco0-1.png",
        position: "-top-[-30px] left-[-1px]",
        size: "w-8",
        hoverEffect: "scale-110 -rotate-12 translate-x-2",
      },
      {
        src: "/decorations/deco0-1.png",
        position: "md:-top-[-240px] top-[310px] left-[70px] md:left-[50px]",
        size: "w-4",
        hoverEffect: "scale-110 translate-x-2",
      },
      {
        src: "/decorations/deco0-1.png",
        position: "bottom-[10px] right-[20px]",
        size: "w-6",
        hoverEffect: "scale-125 rotate-12",
      },
    ],
    hoverOnly: [
      {
        src: "/decorations/deco0-hover.png",
        position: "-top-[35px] -right-[2px]",
        size: "w-20",
        animation: "scale-110",
        slideFrom: "translate-y-5",
      },
    ],
  },
  7: {
    static: [
      {
        src: "/decorations/deco10-1.png",
        position: "md:bottom-[90px] bottom-[120px] right-[70px] md:right-[50px]",
        size: "w-4",
        hoverEffect: "scale-115 rotate-12",
      },
    ],
    hoverOnly: [
      {
        src: "/decorations/deco10-hover.png",
        position: "md:top-[-70px] top-[-20px] left:-[60px] md:left-[-20px] -rotate-4",
        size: "w-20",
        hoverEffect: "scale-125 rotate-110",
        slideFrom: "-translate-y-10",
        delay: "delay-0",
      },
    ],
  },
  8: {
    static: [
      {
        src: "/decorations/deco2-1.png",
        position: "md:-top-[-230px] top-[300px] left-[30px] md:left-[1px]",
        size: "w-16",
        hoverEffect: "rotate-[120deg] transition-transform duration-700 custom-bounce",
      },
      {
        src: "/decorations/deco2-2.png",
        position: "md:-bottom-[-100px] -bottom-[-110px] right-[30px] md:right-[2px]",
        size: "w-14",
        hoverEffect: "rotate-[-40deg] transition-transform duration-700 custom-bounce",
      },
    ],
    hoverOnly: [
      {
        src: "/decorations/deco2-hover.png",
        position: "-top-[50px] right-[20px]",
        size: "w-14",
        animation: "",
        slideFrom: "-translate-y-10",
      },
    ],
  },
  9: { static: [], hoverOnly: [] },
};

gsap.registerPlugin(useGSAP);

interface HeroProps {
  profile?: Profile | null;
  isContentVisible?: boolean;
  hasBelowFoldSections?: boolean;
}

export default function Hero({
  profile,
  isContentVisible = true,
  hasBelowFoldSections = true,
}: HeroProps) {
  const [displayedJob, setDisplayedJob] = useState("");
  const [cursorVisible, setCursorVisible] = useState(true);
  const heroRef = useRef<HTMLDivElement>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [photoInstanceKey, setPhotoInstanceKey] = useState("ssr");
  const [isHovered, setIsHovered] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const heroPhotos = useMemo(() => profile?.about?.hero_photo_urls || [], [profile?.about?.hero_photo_urls]);
  const isProfilePictureVisible = profile?.about?.show_profile_picture !== false;
  const hasPhoto = isProfilePictureVisible && heroPhotos.length > 0;

  const currentDecorations = DECORATIONS_CONFIG[currentIndex] || { static: [], hoverOnly: [] };

  // Restore the last viewed photo BEFORE the browser paints (layout effect, not passive effect).
  // The server always renders photo #1 (it cannot read localStorage). If we only swapped `src`
  // on the same <img>, the browser would keep showing photo #1 until the new one finished
  // loading. So when a different photo is restored we also change `photoInstanceKey`, making
  // React create a fresh <img> that starts directly with the correct photo (React does not
  // patch a mismatched `src` during hydration).
  useLayoutEffect(() => {
    try {
      const savedIndex = localStorage.getItem("hero_last_index");
      if (savedIndex !== null) {
        const idx = parseInt(savedIndex, 10);
        if (!isNaN(idx) && idx > 0 && heroPhotos.length > 0 && idx < heroPhotos.length) {
          const img = new Image();
          img.src = heroPhotos[idx];
          setCurrentIndex(idx);
          setPhotoInstanceKey("restored");
        }
      }
    } catch {
      // localStorage may be blocked; fall back to the first photo
    }
  }, [heroPhotos]);

  useEffect(() => {
    // Check mobile screen
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);

    // Warm remaining hero photos into browser cache in the background after initial render
    const preloadTimer = setTimeout(() => {
      heroPhotos.forEach((url) => {
        if (url) {
          const img = new Image();
          img.src = url;
        }
      });
    }, 800);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(preloadTimer);
    };
  }, [heroPhotos]);

  const showDecorations = isHovered || isMobile;

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleClick = () => {
    if (heroPhotos.length <= 1 || isAnimating) return;
    setIsAnimating(true);
    setTimeout(() => {
      let nextIndex = currentIndex + 1;
      if (nextIndex >= heroPhotos.length) {
        nextIndex = 0;
      }
      setCurrentIndex(nextIndex);
      localStorage.setItem("hero_last_index", nextIndex.toString());
      setTimeout(() => setIsAnimating(false), 200);
    }, 150);
  };

  // Typewriter Effect
  useEffect(() => {
    // Blinking cursor
    const intervalId = setInterval(() => {
      setCursorVisible((v) => !v);
    }, 500);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const text = profile?.about?.job_title || "";
    if (!text) return;

    let i = 0;
    setDisplayedJob("");
    let typingTimer: NodeJS.Timeout;

    const typeChar = () => {
      if (i < text.length) {
        // Gunakan substring agar tidak ada race condition pada previous state
        setDisplayedJob(text.substring(0, i + 1));
        i++;
        typingTimer = setTimeout(typeChar, 100);
      }
    };

    // Start after 1s (matching GSAP delay)
    const startTimer = setTimeout(typeChar, 1000);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(typingTimer);
    };
  }, [profile?.about?.job_title]);

  useGSAP(
    () => {
      if (!profile || !profile.about) return;

      const footerEl = document.getElementById("public-footer");

      // Minimalist mode (!hasPhoto): staggered reveal from Hero items -> Footer
      if (!hasPhoto) {
        if (!isContentVisible) {
          gsap.set(".hero-stagger-item", { autoAlpha: 0, y: 18 });
          if (!hasBelowFoldSections && footerEl) {
            gsap.set(footerEl, { autoAlpha: 0, y: 12 });
          }
          return;
        }

        const tl = gsap.timeline();

        tl.fromTo(
          ".hero-stagger-item",
          { y: 16, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.5,
            stagger: 0.1,
            ease: "power2.out",
            clearProps: "all",
          },
        );

        if (!hasBelowFoldSections && footerEl) {
          tl.fromTo(
            footerEl,
            { y: 10, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.5,
              ease: "power2.out",
              clearProps: "all",
            },
            "-=0.38",
          );
        }
        return;
      }

      const tl = gsap.timeline();

      tl.from(".hero-text", {
        y: 20,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power2.out",
      }).from(
        ".hero-content",
        {
          y: 20,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power2.out",
        },
        "-=0.6",
      );

      if (isProfilePictureVisible && heroPhotos.length > 0) {
        tl.from(
          ".hero-image",
          {
            y: 100,
            opacity: 0,
            scale: 0.9,
            duration: 1.2,
            ease: "elastic.out(1, 0.75)",
          },
          "-=1.0",
        );
      }
    },
    { scope: heroRef, dependencies: [profile, hasPhoto, hasBelowFoldSections, isContentVisible] },
  );

  if (!profile || !profile.about) {
    return null;
  }

  const proseStyles = `
    div.callout {
      position: relative !important;
    }
    .prose div.callout p { color: #a3a3a3 !important; }
    .dark .prose div.callout p { color: #737373 !important; }
    div.callout::before {
      content: '';
      position: absolute;
      left: 0;
      top:1.5em;
      bottom: 1.5em;
      width: 4px;
      background: #d4d4d8;
      border-radius: 2px;
    }
    .dark div.callout::before {
      background: #404040;
    }
    /* Custom blockquote styling to match callout border */
    .prose blockquote {
      position: relative !important;
      border-left: none !important;
      padding-left: 1.5rem !important;
    }
    .prose blockquote::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0.5em;
      bottom: 0.5em;
      width: 4px;
      background: #d4d4d8;
      border-radius: 2px;
    }
    .dark .prose blockquote::before {
      background: #404040;
    }
    .prose p:empty::before { content: "\\00a0"; display: inline-block; }
    .prose p { color: #404040  !important; font-size: 16px; line-height: 24px }
    .dark .prose p { color: #a3a3a3  !important; }
    .prose a { font-weight: 400 !important; color: #000000 !important; text-decoration: underline !important; text-decoration-color: #d4d4d8 !important; text-underline-offset: 2px !important; transition: all 0.2s ease-in-out; }
    .dark .prose a { color: #e5e5e5 !important; text-decoration-color: #3f3f46 !important; }
    .prose a:hover { text-decoration-color: #171717 !important; }
    .dark .prose a:hover { text-decoration-color: #e5e5e5 !important; }
    .prose img { display: block; margin: 1.5em auto; max-width: 100%; height: auto; }
    .prose h2, .prose h3 { position: relative; font-weight:normal; }
    .prose h2::before, .prose h3::before { content: "#"; position: absolute; left: -1em; opacity: 0; color: #a3a3a3; transition: opacity 0.2s ease-in-out; }
    .prose h2:hover::before, .prose h3:hover::before { opacity: 1; }
    .prose ul { list-style-type: disc; padding-left: 1.5em; margin-bottom: 1em; }
    .prose ol { list-style-type: decimal; padding-left: 1.5em; margin-bottom: 1em; }
    .prose li { margin-bottom: 0.5em; }
  `;

  if (!hasPhoto) {
    return (
      <section
        ref={heroRef}
        className={`flex justify-center px-6 font-sans text-black dark:text-white ${hasBelowFoldSections
          ? "-mt-12 md:-mt-2 min-h-screen py-24"
          : "-mt-8 md:-mt-2 pt-16 md:pt-24 pb-4"
          }`}>
        <div
          className={`container max-w-[560px] w-full flex flex-col mx-auto ${hasBelowFoldSections ? "mt-10" : "mt-4 md:mt-10"
            }`}>
          <div className="mb-6 md:mb-10">
            <h1 className="hero-stagger-item text-[24px] font-normal leading-snug tracking-tight text-black dark:text-white">
              {profile.about.name}
            </h1>
            <span className="hero-stagger-item block text-base text-neutral-500 dark:text-neutral-500">
              Indonesia
            </span>
          </div>

          <div>
            <style>{proseStyles}</style>
            <div className="hero-stagger-item">
              <HeroDescriptionContent html={profile.about.about_description} />
            </div>
          </div>

          <div className="hero-stagger-item mt-6 md:mt-8">
            <HomeQuote />
          </div>

          {profile.social_media && profile.social_media.length > 0 && (
            <div className="hero-stagger-item mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
              {profile.social_media.map((social, index) => {
                const label = social.platform_name || (social as any).name || "Link";
                return (
                  <a
                    key={social.id ?? `${index}-${label}`}
                    href={social.url}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors duration-200">
                    <Icon icon={social.icon} className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          )}

          {/* <div className="hero-content mt-4 w-full flex justify-start">
            <LeaveMark />
          </div> */}
        </div>
      </section>
    );
  }

  return (
    <div
      ref={heroRef}
      className={`container mx-auto px-6 ${hasPhoto ? "pt-26 pb-6 items-center" : "pt-24 pb-6 items-start"
        } md:pt-8 md:pb-0 md:items-center min-h-screen flex justify-center overflow-hidden`}>
      <div className={`flex flex-col-reverse md:flex-row items-center justify-between w-full max-w-4xl gap-2 ${hasPhoto ? "mt-8" : "mt-0 md:mt-8"
        }`}>
        {/* Left Content */}
        <div className={`flex-1 flex flex-col items-start space-y-3 md:space-y-3 ${hasPhoto ? "mt-4" : "mt-0 md:mt-4"
          }`}>
          <div className="space-y-0.5">
            <h1 className="hero-text text-4xl md:text-5xl font-bold leading-tight tracking-tight">
              Hi, I&apos;m{" "}
              <span className="underline decoration-4 underline-offset-4 decoration-black dark:decoration-white">
                {profile.about.name}
              </span>
            </h1>

            <h2 className="hero-text text-xl md:text-2xl lg:text-3xl font-medium text-gray-800 dark:text-gray-200 pt-1 min-h-[1.5em] flex items-center">
              <span>{displayedJob}</span>
              <span
                className={`inline-block w-[2px] h-[24px] md:h-[32px] bg-black dark:bg-white ml-1 align-middle transition-opacity duration-100 ${cursorVisible ? "opacity-100" : "opacity-0"
                  }`}></span>
            </h2>
          </div>

          <div className="hero-content">
            <style>{proseStyles}</style>
            <HeroDescriptionContent html={profile.about.about_description} />
          </div>

          <div className="hero-content flex flex-wrap gap-2 font-medium text-xs">
            <div className="flex items-center gap-1.5 py-1">
              <Icon icon="mdi:map-marker" className="text-[#404040] dark:text-[#a3a3a3]" />
              <span className="text-[#404040] dark:text-[#a3a3a3]">Based in Indonesia</span>
            </div>
            {(profile.about.is_status_schedule_enabled || profile.about.status_message) && (
              <LiveStatus
                statusMessage={profile.about.status_message}
                lastUpdatedAt={profile.about.status_last_updated_at}
                locationTimezone={profile.about.location_timezone}
                isStatusScheduleEnabled={profile.about.is_status_schedule_enabled}
                statusScheduleDays={profile.about.status_schedule_days}
                statusScheduleStartTime={profile.about.status_schedule_start_time}
                statusScheduleEndTime={profile.about.status_schedule_end_time}
                statusMessageActive={profile.about.status_message_active}
                statusMessageInactive={profile.about.status_message_inactive}
              />
            )}
          </div>

          <div className="hero-content flex gap-3 pt-1 w-full md:w-auto">
            {profile.about.show_resume_button !== false && (
              <a
                href={profile.about.cv_url}
                target="_blank"
                rel="noreferrer"
                className="flex-none px-6 flex items-center justify-center gap-2 bg-white text-black dark:bg-dark-bg dark:text-white py-2 rounded-xl border border-black/20 dark:border-white/20 font-bold text-sm shadow-[0_4px_14px_0_rgba(0,0,0,0.1)] dark:shadow-[0_4px_14px_0_rgba(255,255,255,0.05)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.15)] hover:bg-gray-50 dark:hover:bg-white/5 active:scale-95 transition-all">
                <Icon icon="mdi:file-download-outline" className="w-4 h-4 md:w-5 md:h-5" />
                <span>View Resume</span>
              </a>
            )}
          </div>

          <hr className="hero-content w-full border-t border-black/20 dark:border-white/20" />

          <div className="hero-content flex flex-col md:flex-row items-start md:items-center gap-2 text-xs font-bold">
            <span className="whitespace-nowrap text-[#404040] dark:text-[#a3a3a3]">Find me on:</span>
            <div className="flex flex-wrap gap-2">
              {profile.social_media?.map((social: any, index) => (
                <a
                  key={`${index}-${social.name}`}
                  href={social.url}
                  aria-label={social.name}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 border border-black/20 dark:border-white/20 rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 hover:shadow-sm transition-all duration-200"
                  title={social.name}>
                  <Icon icon={social.icon} className="w-4 h-4 text-black dark:text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* <div className="hero-content mt-4 w-full flex justify-start">
            <LeaveMark />
          </div> */}
        </div>

        {/* Right Content - Profile Image */}
        {isProfilePictureVisible && heroPhotos.length > 0 ? (
          <div className="w-full md:w-5/12 flex justify-center md:justify-end hero-image">
            <div className="relative inline-block w-[400px] md:w-[300px] -mt-18 md:-mt-32">

              {/* Decorations Container */}
              <div
                className={`absolute inset-0 z-20 pointer-events-none transition-bounce-hover ${isAnimating ? "blur-md opacity-50" : "blur-0 opacity-100"}`}>
                {currentDecorations.static.map((deco, idx) => (
                  <img
                    key={`static-${currentIndex}-${idx}`}
                    src={deco.src}
                    alt="decoration"
                    className={`absolute ${deco.position} ${deco.size} transition-bounce-hover ${isHovered ? deco.hoverEffect || "" : ""}`}
                  />
                ))}
                {currentDecorations.hoverOnly.map((deco, idx) => (
                  <img
                    key={`hover-${currentIndex}-${idx}`}
                    src={deco.src}
                    alt="decoration hover"
                    className={`absolute ${deco.position} ${deco.size} transition-bounce-hover ${deco.delay || ""} ${showDecorations ? "opacity-100 translate-x-0 translate-y-0 scale-100 " + (deco.animation || "") : "opacity-0 " + (deco.slideFrom || "scale-50")}`}
                  />
                ))}
              </div>

              { }
              <img
                key={photoInstanceKey}
                loading="eager"
                fetchPriority="high"
                src={heroPhotos[currentIndex]}
                alt={profile.about.name}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onClick={handleClick}
                className={`w-full h-full object-cover border-b border-black/20 dark:border-white/20 transition-bounce-hover ${isHovered ? "scale-[1.08]" : "scale-100"
                  } ${isAnimating ? "blur-md opacity-50" : "blur-0 opacity-100"}`}
              />
            </div>
          </div>
        ) : (
          <div className="hidden md:block md:w-5/12" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
