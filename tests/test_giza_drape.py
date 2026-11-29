"""The Giza satellite picture: its stretch, and the real pyramids painted out of it. No network."""

import importlib.util
import json
import sys
from pathlib import Path

import numpy as np
import pytest
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "Anatolia" / "atlas" / "scripts"
GROUND = ROOT / "Anatolia" / "atlas" / "public" / "walk" / "giza"


def _load(name: str):
    spec = importlib.util.spec_from_file_location(name, SCRIPTS / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def test_a_bright_plateau_is_not_clipped_to_white():
    drape = _load("giza_drape")
    band = np.full((100, 100), 1200.0, dtype=np.float32)
    # A third of the picture is bright sand, a little uneven, as the plateau is.
    band[:, :33] = 5000.0 + np.linspace(0.0, 400.0, 100, dtype=np.float32)[:, None]
    picture = drape.stretch_bands([band, band * 0.9, band * 0.8])
    assert _white_share(picture) < 0.005
    assert picture[50, 10, 0] > picture[50, 10, 2] > picture[50, 60, 2]


def test_a_pyramid_and_its_shadow_are_filled_from_the_sand_around_them():
    drape = _load("giza_drape")
    picture = np.full((120, 120, 3), (210, 190, 150), dtype=np.uint8)
    pyramid = drape.CastPyramid(col=60.0, row=60.0, half_base=10.0, height=14.0)
    sun = drape.SceneSun(azimuth_deg=160.0, elevation_deg=38.0)
    mask = drape.pyramid_mask(picture.shape[:2], [pyramid], sun, 0)
    picture[mask] = (15, 15, 20)
    picture[73:76, 55:65] = (60, 60, 60)  # a ruin against the south side: it stays, and does not smear in
    painted = drape.paint_out_pyramids(picture, [pyramid], sun, 2)
    assert np.abs(painted[mask].astype(int) - (210, 190, 150)).max() <= 2
    assert mask[42, 54] and not mask[80, 63]  # the shadow lies north-north-west of the base
    assert tuple(painted[74, 60]) == (60, 60, 60) and tuple(painted[5, 5]) == (210, 190, 150)


def test_the_committed_picture_has_no_pyramid_or_shadow_under_the_drawn_ones():
    pytest.importorskip("rasterio")
    build = _load("build_giza_terrain")
    drape = sys.modules["giza_drape"]
    record = json.loads((GROUND / "terrain.json").read_text())
    assert record["sceneId"] == drape.SCENE_OF_KNOWN_SUN
    picture = np.asarray(Image.open(GROUND / "drape.jpg").convert("RGB")).astype(np.float32)
    brightness = picture.mean(axis=2)
    for pyramid in build.cast_pyramids(build.model_pyramids(), (record["westM"], record["northM"])):
        mask = drape.pyramid_mask(brightness.shape, [pyramid], drape.SUN_OF_KNOWN_SCENE, 2)
        around = drape.pyramid_mask(brightness.shape, [pyramid], drape.SUN_OF_KNOWN_SCENE, 8) & ~mask
        # No darker than its surroundings, and no black face or shadow left anywhere in it.
        assert brightness[mask].mean() >= brightness[around].mean() - 10.0
        assert brightness[mask].min() >= np.percentile(brightness[around], 5) - 10.0
    # The three small pyramids south of the third are drawn as solids too, and are one painted region.
    origin = (record["westM"], record["northM"])
    mask = build.small_pyramids_mask(brightness.shape, origin, drape.SUN_OF_KNOWN_SCENE, 2)
    around = build.small_pyramids_mask(brightness.shape, origin, drape.SUN_OF_KNOWN_SCENE, 8) & ~mask
    assert 150 < mask.sum() < 400  # three bases of 31 to 42 m and their shadows, at 10 m to a pixel
    assert brightness[mask].mean() >= brightness[around].mean() - 10.0
    assert brightness[mask].min() >= np.percentile(brightness[around], 5) - 10.0


def test_the_committed_picture_is_not_clipped_to_white():
    picture = np.asarray(Image.open(GROUND / "drape.jpg").convert("RGB"))
    # The picture this replaced had 0.25 % of its pixels pure white and 1.6 % with a band at its ceiling.
    assert _white_share(picture) < 0.0005
    assert float(np.mean((picture == 255).any(axis=2))) < 0.005


def _white_share(picture: np.ndarray) -> float:
    return float(np.mean((picture == 255).all(axis=2)))
