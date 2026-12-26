"""The angles the combi is pictured from, in degrees round the model.

At 270 it drives down the page, at 90 up it, at 0 to the left and at 180 to the
right. It spends nearly all its time within 48 degrees of straight up or down, so
those pictures are close together. The rest is only seen while it turns round.
"""
TURNS = sorted([a + s for a in (90, 270) for s in range(-48, 49, 4)] + [0, 14, 28, 152, 166, 180, 194, 208, 332, 346])
# How far above the road the camera hangs, in degrees.
HEIGHT = 36
# Units of the model across one picture.
CELL = 4.3
COLUMNS = 10
