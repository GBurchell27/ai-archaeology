"""Attribution strings for the atlas terrain layers.

The national overview stays on Copernicus. Place relief defaults to GEM-15.
"""

from __future__ import annotations

GEM15_ATTRIBUTION = "This dataset is produced by Google"

GEM15_CREDIT = (
    "GEM-15 surface model (DSM), 15 m. This dataset is produced by Google. "
    "CC BY 4.0. Batchu, Neumann, Li, Allen, Zhang, and Van Arsdale (2026), "
    "GEM-15: Global surface and terrain elevation models (15 meters) from "
    "sub-meter optical stereo imagery, EarthArXiv preprint "
    "https://doi.org/10.31223/X55N75. Experimental and under review, not lidar. "
    "The bare-earth DTM is a neural network trained on US elevation data and is "
    "not this layer: it lowers some occupied mounds. Masked cells, including "
    "water, are filled from Copernicus DEM GLO-30."
)

GEM15_FOOTER = (
    "Place relief: GEM-15 DSM, 15 m. This dataset is produced by Google. "
    "CC BY 4.0. Batchu et al. 2026, EarthArXiv https://doi.org/10.31223/X55N75 "
    "(experimental preprint). Voids filled from Copernicus GLO-30."
)

# The Giza walk's on-screen relief credit. The build, the terrain record and the
# footer all use this string and no other wording.
GIZA_RELIEF_CREDIT = (
    "GEM-15 surface model (DSM), 15 m. This dataset is produced by Google. "
    "CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). "
    "Batchu et al. 2026, EarthArXiv https://doi.org/10.31223/X55N75 "
    "(experimental preprint). Voids filled from Copernicus DEM GLO-30. "
    "Contains modified Copernicus DEM data © DLR e.V. 2010-2014 and "
    "© Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA."
)

# What the Giza build changed in its two sources. Written into the terrain record as its note.
GIZA_GROUND_NOTE = (
    "Pyramid footprints in the surface model are flattened to the ground beside them, "
    "so the drawn pyramids are not a second copy of the mounds. "
    "The peaks of those mounds sit 31 to 36 m from Petrie's centres. "
    "In the satellite picture the faces and shadows of the three main pyramids and of the three small ones "
    "south of the third are painted out with a blend of the ground around them, "
    "so the picture there is not a record of the ground."
)
