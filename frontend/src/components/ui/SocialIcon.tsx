import React from "react";
import type { IconType } from "react-icons";
import {
  RiFacebookCircleLine,
  RiGlobalLine,
  RiInstagramLine,
  RiLinkedinBoxLine,
  RiPinterestLine,
  RiSnapchatLine,
  RiTiktokLine,
  RiTwitterLine,
  RiTwitterXLine,
  RiYoutubeLine,
} from "react-icons/ri";
import { socialPlatformKey } from "@/lib/siteContent";

const icons: Record<string, IconType> = {
  facebook: RiFacebookCircleLine,
  instagram: RiInstagramLine,
  tiktok: RiTiktokLine,
  twitter: RiTwitterLine,
  x: RiTwitterXLine,
  twitterx: RiTwitterXLine,
  linkedin: RiLinkedinBoxLine,
  youtube: RiYoutubeLine,
  pinterest: RiPinterestLine,
  snapchat: RiSnapchatLine,
};

export function SocialIcon({
  platform,
  className,
}: {
  platform: string;
  className?: string;
}) {
  const Icon = icons[socialPlatformKey(platform)] ?? RiGlobalLine;

  return <Icon className={className} aria-hidden="true" />;
}
