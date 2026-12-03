"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import NProgress from "nprogress";
import { logVisitor, getGeoJSLocation } from "@/lib/api/visitor";

import Hero from "./Hero";
import { Profile, Skill, Project, Certificate, Experience as ExperienceType } from "@/types";

const Tech = dynamic(() => import("./Tech"));
const FeaturedProject = dynamic(() => import("./FeaturedProject"));
const FeaturedCertificate = dynamic(() => import("./FeaturedCertificate"));
const Experience = dynamic(() => import("./Experience"));

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HomepageClientProps {
  profile: Profile | null;
  skills: Skill[];
  projects: Project[];
  certificates: Certificate[];
  experiences: ExperienceType[];
}

export default function HomepageClient({
  profile,
  skills,
  projects,
  certificates,
  experiences,
}: HomepageClientProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync top progress bar & ScrollTrigger on initial mount
  useEffect(() => {
    NProgress.done();
    const timer = setTimeout(() => ScrollTrigger.refresh(), 200);
    return () => clearTimeout(timer);
  }, []);

  // Initialize Visitor Tracking (deferred & dynamically imported to keep initial bundle lean)
  useEffect(() => {
    let cancelled = false;

    async function initVisitorTracking() {
      if (cancelled) return;
      try {
        let deviceId = localStorage.getItem("device_id");

        if (!deviceId) {
          const { default: fpPromise } = await import("@fingerprintjs/fingerprintjs");
          if (cancelled) return;
          const fp = await fpPromise.load();
          const result = await fp.get();
          deviceId = result.visitorId;
          localStorage.setItem("device_id", deviceId);
        }

        if (cancelled) return;

        let locationData = {};
        try {
          const geoRes = await getGeoJSLocation();
          const geoData = await geoRes.json();
          if (geoData.ip) {
            locationData = {
              ip_address: geoData.ip,
              city: geoData.city,
              region: geoData.region,
              country: geoData.country,
              isp: geoData.organization_name || geoData.organization,
            };
          }
        } catch (geoErr) {
          console.warn("Failed to fetch GeoIP from client", geoErr);
        }

        if (cancelled) return;

        logVisitor(deviceId as string, locationData).catch((err) =>
          console.error("Failed to log visitor", err)
        );
      } catch (err) {
        if (cancelled) return;
        console.error("Failed to initialize FingerprintJS", err);
        let deviceId = localStorage.getItem("device_id");
        if (!deviceId) {
          deviceId = crypto.randomUUID();
          localStorage.setItem("device_id", deviceId);
        }
        logVisitor(deviceId as string).catch((err) => console.error("Failed to log visitor", err));
      }
    }

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let idleCallbackId: number | undefined;

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleCallbackId = window.requestIdleCallback(
        () => {
          initVisitorTracking();
        },
        { timeout: 2500 }
      );
    } else {
      timeoutId = setTimeout(() => {
        initVisitorTracking();
      }, 2500);
    }

    return () => {
      cancelled = true;
      if (idleCallbackId !== undefined && typeof window !== "undefined" && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleCallbackId);
      }
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    };
  }, []);

  // Removed GSAP Stacking Animation per user request because it caused visual bugs in Next.js

  const heroPhotos = profile?.about?.hero_photo_urls || [];
  const isProfilePictureVisible = profile?.about?.show_profile_picture !== false;
  const hasPhoto = isProfilePictureVisible && heroPhotos.length > 0;

  const hasBelowFoldSections =
    profile?.about?.show_tech_on_home !== false ||
    (profile?.about?.show_featured_projects_on_home !== false && projects.length > 0) ||
    (profile?.about?.show_featured_certificates_on_home !== false && certificates.length > 0) ||
    (profile?.about?.show_experiences_on_home !== false && experiences && experiences.length > 0);

  const isNonScrollableMinimalHome = !hasPhoto && !hasBelowFoldSections;

  return (
    <div
      data-minimal-home={isNonScrollableMinimalHome ? "true" : undefined}
      className={
        isNonScrollableMinimalHome
          ? "h-full bg-transparent font-sans overflow-hidden flex flex-col"
          : "min-h-screen bg-transparent font-sans overflow-x-hidden flex flex-col pb-24 md:pb-0"
      }
      ref={containerRef}
    >

      {isNonScrollableMinimalHome && (
        <style
          dangerouslySetInnerHTML={{
            __html: `
              html:has([data-minimal-home="true"]),
              body:has([data-minimal-home="true"]) {
                height: 100dvh !important;
                max-height: 100dvh !important;
                overflow: hidden !important;
              }
              .public-theme:has([data-minimal-home="true"]) {
                height: 100dvh !important;
                min-height: 100dvh !important;
                max-height: 100dvh !important;
                overflow: hidden !important;
              }
              .public-theme:has([data-minimal-home="true"]) > main {
                flex: 1 1 0% !important;
                min-height: 0 !important;
                overflow: hidden !important;
              }
            `,
          }}
        />
      )}

      {/* Konten Web (Langsung visible sejak SSR untuk instant paint & SEO/GSC) */}
      <div id="main-content-wrapper">
        <Hero
          profile={profile}
          hasBelowFoldSections={hasBelowFoldSections}
        />

        {profile?.about?.show_tech_on_home !== false && (
          <Tech skills={skills} profile={profile} />
        )}

        {profile?.about?.show_featured_projects_on_home !== false && (
          <div className="relative z-0">
            <FeaturedProject projects={projects} />
          </div>
        )}

        {profile?.about?.show_featured_certificates_on_home !== false && (
          <div className="relative z-10">
            <FeaturedCertificate certificates={certificates} />
          </div>
        )}

        {profile?.about?.show_experiences_on_home !== false && experiences && experiences.length > 0 && (
          <div className="relative z-20">
            <Experience experiences={experiences} />
          </div>
        )}
      </div>
    </div>
  );
}
