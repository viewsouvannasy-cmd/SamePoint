import Svg, { Path } from "react-native-svg";
import { IconType } from "@/types/icon";

export default function UnpinIcon({
  size = 24,
  color = "currentColor",
  strokeWidth = 1.6,
  ...props
}: IconType) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      {/* Head cap */}
      <Path
        d="M8.5 3h7"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {/* Neck and flared base */}
      <Path
        d="M10 3v6.7l-3 3.1a1 1 0 0 0 .7 1.7h8.6a1 1 0 0 0 .7-1.7l-3-3.1V3"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Needle */}
      <Path
        d="M12 14.5v6.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {/* Slash */}
      <Path
        d="M3.5 3.5l17 17"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}
