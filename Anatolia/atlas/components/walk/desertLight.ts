import { EVENING_LIGHT, EVENING_SKY, SUN_DIRECTION, type WalkLook } from "./eveningLight";

/**
 * The sky and light of a site that brings its own ground, kilometres wide: a generic clear late afternoon with dust
 * haze. A rendering choice: every colour and strength is [EST], chosen by eye. The sun stands where it does in the
 * other models. It is not the sky of any date, and its direction is no claim about an alignment.
 */
const HAZE_COLOUR = "#edd5b5";

export const DESERT_LOOK: WalkLook = {
  light: {
    // Weaker than the evening key: the pale sand of the satellite picture burns out under it otherwise.
    sun: { direction: SUN_DIRECTION, colour: "#ffdbb0", intensity: 3.25 },
    // Shade here is lit by the sky and by the sunlit sand around it, so the fill is a mix of cool sky and warm bounce: a cast
    // shadow stays sand-coloured, a little cooler than the sunlit ground. The ground colour is the sand's bounce.
    skyFill: { skyColour: "#b6c8ea", groundColour: "#ffce94", intensity: 0.77 },
    sunGlow: { ...EVENING_LIGHT.sunGlow, colour: "#ffe2c0", intensity: 0.45 },
    // On the faces turned from the sun: the far sky together with the light the bright desert throws back, so it is nearly neutral.
    farSky: { ...EVENING_LIGHT.farSky, colour: "#e6e2dc", intensity: 0.45 },
    // Times the site's backdrop factor: at Giza the air starts to pale things at 150 m and has taken them by 4.5 km.
    haze: { colour: HAZE_COLOUR, nearM: 15, farM: 450 },
  },
  sky: {
    zenith: "#17518a",
    // One colour all round, the haze's own, so that the hazed edge of the ground cannot be told from the sky behind it.
    horizonAway: HAZE_COLOUR,
    horizonSunward: HAZE_COLOUR,
    glow: "#5e4a30",
    sunDisc: EVENING_SKY.sunDisc,
    sunDiscRad: EVENING_SKY.sunDiscRad,
    horizonBand: 0.012,
  },
};
