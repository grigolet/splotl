# Veridia expedition paintings

Run `python3 art-source/cards/make.py` from the repository root with Pillow and WebP support. The script reads card IDs in deck order, writes the 48 lossless game pictures and builds the labelled overview in docs/round28. Keep the two sheets per family in sync with the order in prototype/cards.js.

The built-in image generator painted cast.webp first. Its six adults anchor each row of the overview, in order from the flame-haired pyrotechnician, brass gunsmith and teal sea duelist to the violet lamp keeper, rose glass dancer and green hearth cook. See prompts.md for the directions and reference order. All painted sources are WebP quality 92.

Each numbered sheet has four scenes in reading order. Sheet 1 pairs focused Skill gestures above low-angle Ultimates. Sheet 2 pairs Swap handoffs or reflections above diagonal Dashes. The individual Warm Barrel and Cold Cut repaints supersede the upper-left panels of brass2 and shard1 to clarify the handoff and remove clock markings.

The script trims a narrow margin inside each quadrant, reduces to 240×160 with Lanczos, sharpens at radius 1 and maps the eight images to one 160-colour median-cut palette per family without dithering. Haunt tests at 80, 160 and 240 colours favoured 160 for clean facial shading and bright flames. Nearest-neighbour doubling preserves solid 2×2 blocks for the menu's raw picture mode.
