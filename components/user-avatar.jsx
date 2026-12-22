"use client";

import { useState } from "react";

// Shows the user's profile image, falling back to their initial if the image
// is missing or fails to load (common with expired or blocked Google URLs).
export default function UserAvatar({ user, className = "", fallbackClassName = "" }) {
  const [failed, setFailed] = useState(false);
  const name = user?.name || user?.email || "User";
  const initial = name.trim().charAt(0).toUpperCase() || "U";
  const src = user?.image;

  if (!src || failed) {
    return (
      <span
        className={`flex h-full w-full items-center justify-center font-bold ${fallbackClassName || "bg-accent text-accent-foreground"} ${className}`}
      >
        {initial}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      className={`h-full w-full object-cover ${className}`}
      onError={() => setFailed(true)}
      referrerPolicy="no-referrer"
    />
  );
}
