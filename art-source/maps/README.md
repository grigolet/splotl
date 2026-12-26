# Splotl maps

Eight still backgrounds painted with Codex image_gen (art_source = host_image). The host supplied no model or cost estimate. See prompts.md for prompts, reference order and two earlier takes. Native paintings are 1774×887 WebP quality 92. Runtime images in prototype/img are 1600×800, Lanczos resized from the generated PNGs and encoded WebP quality 81.

## Placement

spots.json uses the whole image, top-left origin, x and width divided by image width, y and height by image height. Apply the same centred cover transform to art and coordinates.

- Harbour values are [centre x, centre y, radius as a fraction of image width]. Label centres at y = 0.52 and 0.78 leave the landmarks visible.
- Each chapter path has 16 ordered samples, ending at the entrance to the boss area. Interpolate by distance in screen pixels and finish at the boss centre. Boss entries are [centre x, centre y, usable width]. The flood repeats the daytime route.
- Trial niches use [left, top, width, height] for the inner openings, left to right.

Checked the centres, paths and boxes on annotated exports against the 844×390 and 16:9 crops with 14% reserved above and below. Some outer plaza rims and flags enter the margins. The useful areas are inset.

## Scenery repair

lantern.webp is the generated brass lantern used for local masked replacements in causeway and foundry sources, layers and thumbnails. Retained the original alpha and used lossless WebP to preserve the rest of the decoded pixels. The two thumbnails were patched in place. Rebuilding scenery from source with places.py would re-encode entire images.
