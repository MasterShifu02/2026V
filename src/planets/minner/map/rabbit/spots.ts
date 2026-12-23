import type { Point } from "../world";

// Each clip follows the snow-covered branches on winter.webp. The approach
// starts in the forest, but both resting places must be on walkable snow.
type Spot = {
  den: Point;
  edge: Point;
  via: Point[];
  rest: Point;
  bold: Point[];
  clip: string;
};

export const spots: Spot[] = [
  // Above the lantern to the right of the house.
  {
    den: { x: 1018, y: 161 }, edge: { x: 943, y: 173 },
    via: [{ x: 957, y: 220 }, { x: 926, y: 274 }],
    rest: { x: 906, y: 292 },
    bold: [{ x: 879, y: 309 }, { x: 866, y: 279 }],
    clip: "M700 40H987L965 93 972 98 953 116 965 117 923 151 945 150 958 142 955 153 978 142 956 175 970 179 985 169 985 212H1040V460H700Z"
  },
  // Between the berries and the rocks to the left of the house.
  {
    den: { x: 182, y: 257 }, edge: { x: 247, y: 275 },
    via: [{ x: 248, y: 318 }, { x: 280, y: 364 }],
    rest: { x: 324, y: 369 },
    bold: [{ x: 357, y: 348 }, { x: 348, y: 380 }],
    clip: "M174 287L211 253 235 269 231 250 263 259 235 231 249 230 226 203 237 201 197 146V80H530V526H174Z"
  },
  // West of the track, just below the lamp.
  {
    den: { x: 83, y: 575 }, edge: { x: 144, y: 566 },
    via: [{ x: 174, y: 608 }, { x: 208, y: 622 }],
    rest: { x: 235, y: 609 },
    bold: [{ x: 260, y: 578 }, { x: 268, y: 630 }],
    clip: "M48 400H101L124 474 99 467 101 490 138 521 113 516 140 566 117 557 126 594 156 636 136 633 173 677 148 671 196 723 129 697V800H410V400Z"
  },
  // From the small spruce by the red berries below the music box.
  {
    den: { x: 1152, y: 771 }, edge: { x: 1097, y: 747 },
    via: [{ x: 1051, y: 730 }, { x: 1006, y: 740 }],
    rest: { x: 971, y: 763 },
    bold: [{ x: 942, y: 797 }, { x: 940, y: 769 }],
    clip: "M760 540H1120V710L1100 744 1108 744 1089 771 1100 769 1071 811 1101 801V963H760Z"
  },
  // At the southern bend of the path, beyond the gift.
  {
    den: { x: 986, y: 976 }, edge: { x: 925, y: 973 },
    via: [{ x: 896, y: 959 }],
    rest: { x: 812, y: 962 },
    bold: [{ x: 798, y: 990 }, { x: 802, y: 925 }],
    clip: "M500 760H961V911L945 934 950 938 930 951 936 955 900 982 914 985 882 1034 867 1122H500Z"
  }
];
