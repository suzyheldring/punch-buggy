import Svg, {
    Circle,
    Defs,
    LinearGradient,
    Path,
    Rect,
    Stop,
} from 'react-native-svg';
  
  type BuggyProps = {
    color: string;
    width?: number;
    split?: boolean;
  };
  
  export default function Buggy({
    color,
    width = 180,
    split = false,
  }: BuggyProps) {
    const height = width * 0.58;
    const bodyFill = split ? 'url(#splitColor)' : color;
  
    return (
      <Svg
        width={width}
        height={height}
        viewBox="0 0 360 210"
      >
        {/* Half white / half black fill for "Other" */}
        <Defs>
          <LinearGradient
            id="splitColor"
            x1="0"
            y1="0"
            x2="1"
            y2="0"
          >
            <Stop offset="0" stopColor="#F1EFE8" />
            <Stop offset="0.5" stopColor="#F1EFE8" />
            <Stop offset="0.5" stopColor="#292929" />
            <Stop offset="1" stopColor="#292929" />
          </LinearGradient>
        </Defs>
  
        {/* Main rounded Beetle body */}
        <Path
          d="
            M42 145
            C48 112 68 88 102 78
            C118 42 150 24 184 24
            C222 24 251 45 266 79
            C296 86 316 106 323 137
            C325 144 326 151 326 158
            L311 158
            C307 137 290 122 269 122
            C248 122 231 137 227 158
            L132 158
            C128 137 111 122 90 122
            C69 122 52 137 48 158
            L36 158
            C36 153 38 149 42 145
            Z
          "
          fill={bodyFill}
        />
  
        {/* Domed roof */}
        <Path
          d="
            M110 79
            C127 47 154 34 185 34
            C216 34 243 49 257 79
            Z
          "
          fill={bodyFill}
        />
  
        {/* Windows */}
        <Path
          d="
            M128 79
            C143 55 162 45 181 44
            L181 79
            Z
          "
          fill="#F7F3E8"
        />
  
        <Path
          d="
            M188 44
            C210 47 229 59 242 79
            L188 79
            Z
          "
          fill="#F7F3E8"
        />
  
        {/* Wheels */}
        <Circle cx="90" cy="158" r="27" fill="#292929" />
        <Circle cx="269" cy="158" r="27" fill="#292929" />
  
        <Circle cx="90" cy="158" r="14" fill="#F7F3E8" />
        <Circle cx="269" cy="158" r="14" fill="#F7F3E8" />
  
        {/* Tiny bumpers */}
        <Rect
          x="22"
          y="146"
          width="24"
          height="8"
          rx="4"
          fill="#292929"
        />
  
        <Rect
          x="320"
          y="146"
          width="22"
          height="8"
          rx="4"
          fill="#292929"
        />
      </Svg>
    );
  }