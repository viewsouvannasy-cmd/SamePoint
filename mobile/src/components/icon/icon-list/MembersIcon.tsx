import Svg, { Circle, Path } from "react-native-svg";

import { IconType } from "@/types/icon";

export default function MembersIcon({
  size = 24,
  color = "currentColor",
  strokeWidth = 1.6,
  ...props
}: IconType) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      {/* Main person: head */}
      <Circle cx={9} cy={8} r={3} stroke={color} strokeWidth={strokeWidth} />
      {/* Main person: shoulders */}
      <Path
        d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Second person (behind): head */}
      <Path
        d="M16 5a3 3 0 0 1 0 6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Second person (behind): shoulders */}
      <Path
        d="M18 14c2 .6 3 2.5 3 6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
