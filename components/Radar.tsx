"use client";

import { useState } from "react";
import { mockOpportunities, type ProfileId } from "@/data/mockOpportunities";
import Hero from "./Hero";
import Opportunities from "./Opportunities";
import ProcessStrip from "./ProcessStrip";
import SectionRise from "./SectionRise";

export default function Radar() {
  const [profile, setProfile] = useState<ProfileId>("fsc");
  // Best match first, then the soonest deadline (ISO dates sort as strings).
  const ranked = [...mockOpportunities].sort(
    (a, b) => b.match[profile] - a.match[profile] || a.deadline.localeCompare(b.deadline),
  );

  return (
    <main id="top">
      <SectionRise>
        <Hero profile={profile} onProfileChange={setProfile} ranked={ranked} />
      </SectionRise>
      <SectionRise>
        <ProcessStrip profile={profile} ranked={ranked} />
      </SectionRise>
      <SectionRise>
        <Opportunities profile={profile} ranked={ranked} />
      </SectionRise>
    </main>
  );
}
