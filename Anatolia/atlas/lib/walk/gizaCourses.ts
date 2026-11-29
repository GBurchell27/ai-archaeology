/**
 * Measured levels of the tops of the courses of the three main pyramids of Giza, in Petrie's inches above each
 * pyramid's base, lowest course first. Figures only: `gizaLayout.ts` hangs them on the pyramids.
 *
 * [P]  = Petrie 1883, The Pyramids and Temples of Gizeh, as in `gizaLayout.ts`.
 * [PL] = Petrie's Plate viii, "Levels of the Courses of the Great Pyramid", as transcribed into a table by
 *        R. Birdsall and G. Oaten, "Corrected Great Pyramid Course Elevations" (issued 2003),
 *        https://www.ronaldbirdsall.com/gizeh/errata/levels.html, read 2026-11. Petrie wrote the levels on the plate by
 *        hand. The table was read as text; nothing was measured from the plate. The transcribers changed three
 *        entries and say so: course 70 is 2237.7 and 2237.9 where the plate has 2337.7 and 2337.9, course 132 at the
 *        south-west is 3888.9 where others have read 3888.0, and course 2 at the south-west is the mean of the two
 *        values the plate gives, 110.0 and 110.2.
 *
 * This is the one table of the model still cited to that transcription. The rest of [P] is cited to the first
 * edition at the Internet Archive (`gizaLayout.ts`), whose scan has the plate only as a picture, on leaves n290 and
 * n291. Those two leaves show courses 72 to 203; courses 1 to 71 are not in the scan, so they and the first and third
 * of the transcribers' changes rest on the transcription alone. The numbers Petrie wrote on the two leaves were read
 * against this table in 2026-11: at both corners, courses 72 to 97 and 116 to 201, some 220 levels, and the two
 * courses above them that are left out. All agree but two that the scan does not settle: at course 121, south-west,
 * the last figure of 3621.8 is a 3 or an 8; at course 132, south-west, the last figure of 3888.9 is a blot, which is
 * the entry the transcribers flag. Courses 98 to 115 are on leaf n290 and were not read figure by figure.
 */

const INCH_M = 0.0254;
const metres = (levelsIn: readonly number[]) => levelsIn.map((level) => level * INCH_M);

/**
 * [PL] The Great Pyramid, north-east corner, courses 1 to 201. [P] §23: levelled, and read to a hundredth of an inch.
 * The plate has two more courses at this corner only, to 5430.4 and 5451.8 inches. They are left out: [P] §25 takes
 * the top of the core at 5407.9, and the transcribers note that the two no longer exist.
 */
const KHUFU_NORTH_EAST_IN = [
  58.6, 107.7, 155.9, 199.9, 240.1, 278.1, 317.3, 355.1, 391.5, 427.5, 461.2, 490.9, 520.7, 550.1, 579.4,
  608.3, 636.3, 667.4, 705.5, 729.0, 752.8, 787.3, 820.3, 852.7, 885.0, 915.8, 945.5, 974.7, 1002.8, 1031.0,
  1058.8, 1085.1, 1111.4, 1137.6, 1187.4, 1228.5, 1266.7, 1303.0, 1336.9, 1368.8, 1399.7, 1427.7, 1461.0, 1502.1, 1540.0,
  1567.3, 1602.9, 1638.4, 1669.6, 1697.6, 1724.2, 1750.5, 1776.1, 1801.8, 1827.1, 1851.9, 1874.4, 1903.0, 1931.7, 1959.8,
  1986.0, 2010.4, 2036.4, 2062.0, 2088.2, 2111.9, 2146.9, 2177.5, 2209.9, 2237.7, 2266.5, 2292.3, 2317.6, 2348.0, 2377.0,
  2400.6, 2426.1, 2449.8, 2472.9, 2497.0, 2520.2, 2543.5, 2566.1, 2593.9, 2616.8, 2643.1, 2665.0, 2688.1, 2710.8, 2749.3,
  2783.6, 2816.7, 2846.1, 2872.2, 2897.8, 2920.8, 2946.8, 2984.3, 3022.6, 3058.2, 3091.7, 3119.1, 3148.4, 3174.7, 3201.1,
  3226.1, 3250.9, 3280.2, 3306.8, 3330.0, 3352.9, 3377.0, 3400.2, 3423.2, 3445.3, 3472.4, 3494.8, 3530.4, 3562.2, 3592.0,
  3621.1, 3647.1, 3673.5, 3697.8, 3722.6, 3745.6, 3768.2, 3791.0, 3813.1, 3839.7, 3864.6, 3887.8, 3909.3, 3932.1, 3953.3,
  3977.0, 3999.3, 4025.0, 4050.5, 4072.2, 4093.2, 4116.3, 4137.2, 4168.3, 4192.5, 4216.4, 4238.5, 4260.4, 4282.1, 4308.7,
  4333.1, 4356.1, 4378.3, 4400.1, 4420.6, 4441.9, 4463.1, 4484.7, 4505.3, 4526.8, 4547.5, 4571.3, 4593.4, 4619.2, 4640.6,
  4661.8, 4682.4, 4702.4, 4722.9, 4743.7, 4763.4, 4784.6, 4805.4, 4825.1, 4845.4, 4865.9, 4886.2, 4906.3, 4926.9, 4953.4,
  4978.1, 5001.4, 5023.9, 5046.1, 5066.8, 5087.9, 5107.6, 5128.5, 5149.0, 5169.4, 5190.6, 5210.7, 5231.3, 5252.0, 5271.8,
  5295.7, 5319.2, 5341.3, 5362.9, 5385.7, 5407.9,
];

/** [PL] The Great Pyramid, south-west corner, courses 1 to 201. */
const KHUFU_SOUTH_WEST_IN = [
  57.6, 110.1, 155.4, 199.9, 238.8, 278.4, 322.5, 357.4, 391.6, 429.3, 461.9, 495.9, 521.6, 550.8, 579.0,
  607.1, 635.4, 666.5, 705.6, 729.7, 752.2, 787.3, 820.4, 852.7, 885.1, 916.3, 945.9, 975.1, 1003.1, 1030.9,
  1059.2, 1085.2, 1111.4, 1137.7, 1186.9, 1228.7, 1266.7, 1303.0, 1336.8, 1368.6, 1399.3, 1428.7, 1460.8, 1501.9, 1540.0,
  1568.2, 1603.1, 1638.2, 1669.6, 1697.7, 1724.2, 1750.7, 1776.3, 1801.6, 1826.7, 1851.5, 1876.5, 1902.1, 1931.7, 1959.4,
  1985.8, 2010.8, 2037.0, 2063.1, 2088.6, 2112.9, 2146.9, 2178.6, 2209.8, 2237.9, 2266.0, 2292.1, 2318.0, 2348.5, 2377.8,
  2402.6, 2426.5, 2449.9, 2473.4, 2497.5, 2521.0, 2544.1, 2566.8, 2594.6, 2617.4, 2643.4, 2666.1, 2688.5, 2711.7, 2749.9,
  2785.4, 2817.3, 2846.6, 2872.8, 2898.1, 2922.0, 2944.7, 2985.6, 3024.6, 3058.9, 3091.3, 3120.6, 3149.5, 3176.0, 3202.6,
  3227.1, 3251.9, 3281.3, 3307.9, 3331.2, 3354.8, 3377.8, 3401.7, 3423.8, 3446.5, 3472.8, 3496.0, 3530.9, 3563.2, 3592.5,
  3621.8, 3648.0, 3675.2, 3698.6, 3722.6, 3745.6, 3768.5, 3791.3, 3814.7, 3841.0, 3865.8, 3888.9, 3911.0, 3932.9, 3954.7,
  3977.1, 4000.8, 4027.2, 4051.8, 4074.1, 4095.6, 4117.6, 4139.5, 4168.4, 4194.6, 4217.7, 4240.5, 4262.2, 4284.4, 4310.5,
  4335.4, 4358.8, 4381.4, 4402.6, 4423.9, 4444.7, 4466.1, 4487.1, 4508.4, 4529.6, 4550.6, 4574.0, 4597.0, 4621.9, 4643.8,
  4664.7, 4685.0, 4705.6, 4725.9, 4746.0, 4766.7, 4787.1, 4807.5, 4827.9, 4848.0, 4868.5, 4888.3, 4909.2, 4929.0, 4955.3,
  4980.7, 5003.5, 5026.4, 5048.5, 5069.9, 5089.9, 5110.7, 5131.0, 5151.6, 5171.7, 5192.2, 5212.8, 5233.4, 5253.8, 5274.6,
  5298.2, 5320.9, 5342.9, 5364.3, 5386.8, 5409.2,
];

/** The mean of the two corners, which differ by 5.2 inches at most. Its last level is the present top of [P] §25. */
export const KHUFU_COURSE_TOPS_M = metres(KHUFU_NORTH_EAST_IN.map((level, course) => (level + KHUFU_SOUTH_WEST_IN[course]) / 2));

/**
 * [P] §68: the Second Pyramid, south-west corner, the lowest twelve courses, the fifth at 207.5 and the tenth at
 * 416.5. Petrie says the four corners "were not levelled together, but are only adjusted". The lowest courses there
 * are hewn rock and blocks of the hill's own rock. No level above these was read.
 */
export const KHAFRE_COURSE_TOPS_M = metres([41.5, 86.5, 132.5, 179.5, 207.5, 242.5, 293.0, 340.0, 381.5, 416.5, 437.5, 457.5]);

/**
 * [P] §82: the Third Pyramid, north-east corner, the lowest forty courses, "rather more than halfway up", from the
 * base level Petrie adopts, 40.3 inches below the first joint. The sixteenth, at 645.2, is where the granite ceased.
 */
export const MENKAURE_COURSE_TOPS_M = metres([
  40.3, 81.5, 122.3, 160.9, 197.7, 233.7, 276.1, 316.4, 359.1, 401.0,
  442.4, 481.1, 523.9, 563.8, 606.4, 645.2, 689.4, 725.0, 758.9, 798.8,
  831.8, 860.4, 890.6, 916.8, 943.5, 967.0, 1002.4, 1023.0, 1052.3, 1077.9,
  1102.4, 1134.6, 1155.6, 1191.3, 1214.1, 1250.9, 1284.7, 1318.6, 1350.1, 1383.5,
]);
