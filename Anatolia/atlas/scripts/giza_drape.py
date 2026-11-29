"""The Giza drape as a picture: its stretch to 8 bits, and painting the real pyramids out of it.

Pure numpy and Pillow, no network. Positions are pixels of the picture, never
geographic coordinates. The walk draws its own pyramids, so the picture must
not keep a second copy of their faces and shadows beside them.
"""

import math
from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageDraw

# One linear stretch shared by the three bands, so no band is pushed against white on its own
# and the colour balance is the scene's. Percentiles of all three bands' values together.
STRETCH_PERCENTILES = (0.5, 99.9)
# The stretched values are reflectance, which is linear, and a JPEG is read as sRGB: without this curve the
# picture is dark and orange. 2.2 is the usual stand-in for the sRGB curve.
STRETCH_GAMMA = 2.2
# [EST] the shadow is drawn this much longer than level ground and a view from straight above would
# give: the ground north of the bases falls away, and the scene is seen a little from one side.
SHADOW_REACH_SCALE = 1.25
# Passes of the neighbour average. More than the square of the widest mask in pixels, so it settles.
FILL_PASSES = 4000
# [EST] ring pixels darker than this share of the ring are read as that bright when the mask is filled.
RING_FLOOR_PERCENTILE = 25
SCENE_OF_KNOWN_SUN = "S2B_36RUU_20261118_1_L2A"


@dataclass(frozen=True)
class SceneSun:
    """Where the sun stood when the scene was taken, in degrees: clockwise from north, and above the horizon."""

    azimuth_deg: float
    elevation_deg: float


# For SCENE_OF_KNOWN_SUN, as the scene's own metadata gives it (view:sun_azimuth, view:sun_elevation), rounded.
SUN_OF_KNOWN_SCENE = SceneSun(azimuth_deg=162.6, elevation_deg=38.6)


@dataclass(frozen=True)
class CastPyramid:
    """One real pyramid as the picture holds it, in pixels: the centre, half the base, and the height."""

    col: float
    row: float
    half_base: float
    height: float


def stretch_bands(bands: list[np.ndarray]) -> np.ndarray:
    """Three reflectance bands as one 8-bit picture, with almost nothing clipped to white."""
    stack = np.dstack(bands).astype(np.float32)
    finite = stack[np.isfinite(stack)]
    if finite.size == 0:
        raise RuntimeError("Sentinel-2 bands are empty")
    low, high = np.percentile(finite, STRETCH_PERCENTILES)
    span = max(float(high - low), 1.0)
    scaled = np.clip((np.nan_to_num(stack, nan=float(low)) - low) / span, 0.0, 1.0)
    return (scaled ** (1.0 / STRETCH_GAMMA) * 255.0).astype(np.uint8)


def pyramid_mask(shape: tuple[int, int], pyramids: list[CastPyramid], sun: SceneSun, margin_px: int) -> np.ndarray:
    """True where a pyramid's base or its shadow lies, grown by `margin_px`."""
    canvas = Image.new("L", (shape[1], shape[0]), 0)
    draw = ImageDraw.Draw(canvas)
    for pyramid in pyramids:
        _draw_base_and_shadow(draw, pyramid, sun)
    return _grown(np.asarray(canvas) > 0, margin_px)


def paint_out_pyramids(picture: np.ndarray, pyramids: list[CastPyramid], sun: SceneSun, margin_px: int) -> np.ndarray:
    """A copy with each pyramid and its shadow replaced by the ground around them."""
    painted = picture
    # One at a time, so each is filled from its own surroundings and not from another pyramid's.
    for pyramid in pyramids:
        painted = fill_from_surroundings(painted, pyramid_mask(picture.shape[:2], [pyramid], sun, margin_px))
    return painted


def fill_from_surroundings(picture: np.ndarray, mask: np.ndarray) -> np.ndarray:
    """A copy whose masked pixels are a smooth blend of the pixels just outside the mask.

    Pixels outside are not changed. The darkest of them are read as brighter than they are, so a wall or a
    small ruin against the mask does not smear into it.
    """
    rows, cols = np.nonzero(mask)
    if rows.size == 0:
        return picture.copy()
    box = (slice(max(rows.min() - 1, 0), rows.max() + 2), slice(max(cols.min() - 1, 0), cols.max() + 2))
    patch = picture[box].astype(np.float32)
    inside = mask[box]
    ring = patch[_grown(inside, 1) & ~inside]
    patch = np.maximum(patch, np.percentile(ring, RING_FLOOR_PERCENTILE, axis=0))
    patch[inside] = ring.mean(axis=0)
    for _ in range(FILL_PASSES):
        patch[inside] = _neighbour_mean(patch)[inside]
    filled = picture.copy()
    filled[box][inside] = np.clip(np.round(patch[inside]), 0, 255).astype(np.uint8)
    return filled


def _draw_base_and_shadow(draw: ImageDraw.ImageDraw, pyramid: CastPyramid, sun: SceneSun) -> None:
    """The square base, and the shadow as the triangles from each side to where the apex's shadow falls."""
    half = pyramid.half_base
    # Pillow puts a pixel's centre on the whole number.
    col, row = pyramid.col - 0.5, pyramid.row - 0.5
    corners = [(col - half, row - half), (col + half, row - half), (col + half, row + half), (col - half, row + half)]
    reach = pyramid.height / math.tan(math.radians(sun.elevation_deg)) * SHADOW_REACH_SCALE
    away = math.radians(sun.azimuth_deg + 180.0)
    tip = (col + reach * math.sin(away), row - reach * math.cos(away))
    draw.polygon(corners, fill=255)
    for start, end in zip(corners, corners[1:] + corners[:1], strict=True):
        draw.polygon([tip, start, end], fill=255)


def _grown(mask: np.ndarray, pixels: int) -> np.ndarray:
    grown = mask.copy()
    for _ in range(pixels):
        padded = np.pad(grown, 1, mode="constant")
        grown = np.logical_or.reduce([padded[row:row + mask.shape[0], col:col + mask.shape[1]] for row in range(3) for col in range(3)])
    return grown


def _neighbour_mean(patch: np.ndarray) -> np.ndarray:
    padded = np.pad(patch, ((1, 1), (1, 1), (0, 0)), mode="edge")
    return (padded[:-2, 1:-1] + padded[2:, 1:-1] + padded[1:-1, :-2] + padded[1:-1, 2:]) / 4.0
