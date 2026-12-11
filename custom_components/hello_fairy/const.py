"""Integration constants."""
DOMAIN = "hello_fairy"
CONF_ADDRESS = "address"
EFFECT_CHRISTMAS = "Christmas Red & White"
SCENE_EFFECTS = tuple(f"Scene {i:02d}" for i in range(1, 59))
DEFAULT_SCENE_SPEED = 54


def scene_number(effect):
    """Only the captured House scene IDs are accepted."""
    return SCENE_EFFECTS.index(effect) + 1 if effect in SCENE_EFFECTS else None
