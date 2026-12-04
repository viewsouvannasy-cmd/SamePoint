import type { IconType } from "@/types/icon";
import Svg, { Path } from "react-native-svg";

export default function LogoutIcon({
  size = 24,
  color = "currentColor",
  strokeWidth = 2,
}: IconType) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Door bracket */}
      <Path
        d="M11 3H6C4.9 3 4 3.9 4 5V19C4 20.1 4.9 21 6 21H11"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Arrow shaft */}
      <Path
        d="M9 12H21"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Arrow head */}
      <Path
        d="M17 8L21 12L17 16"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
