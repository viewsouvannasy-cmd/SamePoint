import Svg, { Path } from "react-native-svg";

import { IconType } from "@/types/icon";

export default function RestoreIcon({
  size = 24,
  color = "currentColor",
  strokeWidth = 1.9,
  ...props
}: IconType) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      {/* Circular arc (open at the top-left) */}
      <Path
        d="M12 5.25A7.5 7.5 0 1 1 6.33 7.88"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="butt"
      />
      {/* Arrow head pointing left */}
      <Path
        d="M8 5.2 12.1 2.9v4.7z"
        fill={color}
        stroke={color}
        strokeWidth={0.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
