// Written by art/spin_sheet.py: the combi from every side, in one picture.
export const SPIN = {
  columns: 10,
  rows: 6,
  /** Height of the camera above the road, in degrees. */
  height: 36,
  /** Lengths of the model across one picture. The combi is 3.5 long. */
  units: 4.3,
  /** Where the middle of the wheels touches the road, as a share of a picture. */
  foot: { x: 0.5000, y: 0.7100 },
  /** The angle each picture was taken from. 270 drives down the page, 90 up it. */
  turns: [0, 14, 28, 42, 46, 50, 54, 58, 62, 66, 70, 74, 78, 82, 86, 90, 94, 98, 102, 106, 110, 114, 118, 122, 126, 130, 134, 138, 152, 166, 180, 194, 208, 222, 226, 230, 234, 238, 242, 246, 250, 254, 258, 262, 266, 270, 274, 278, 282, 286, 290, 294, 298, 302, 306, 310, 314, 318, 332, 346],
} as const;
