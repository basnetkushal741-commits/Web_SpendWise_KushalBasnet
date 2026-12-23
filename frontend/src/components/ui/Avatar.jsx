import { useState } from "react";
import { uploadUrl } from "../../utils/urls";
import UserArt from "../illustrations/UserArt";

const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-11 w-11 text-base",
  xl: "h-35 w-35 text-6xl",
};

// warm tones from the design, picked from the name so each user keeps one colour
const TONES = ["#C9A27E", "#8B6B4E", "#6B7A72", "#B07A5A", "#A98467"];

export default function Avatar({ user, size = "md" }) {
  const [failedPath, setFailedPath] = useState(null);
  const showImage = user.avatar_path && failedPath !== user.avatar_path;

  if (showImage) {
    return (
      <img
        src={uploadUrl(user.avatar_path)}
        alt={`${user.name} profile picture`}
        loading="lazy"
        decoding="async"
        onError={() => setFailedPath(user.avatar_path)}
        className={`shrink-0 rounded-full object-cover ${sizes[size]}`}
      />
    );
  }

  // an admin without a picture gets the cartoon face from the design
  if (user.role === "admin") {
    return <UserArt className={`shrink-0 rounded-full ${sizes[size]}`} />;
  }

  const tone = TONES[user.name.charCodeAt(0) % TONES.length];
  return (
    <div
      aria-label={`${user.name} profile picture`}
      style={{ backgroundColor: tone }}
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ${sizes[size]}`}
    >
      {user.name.charAt(0).toUpperCase()}
    </div>
  );
}
