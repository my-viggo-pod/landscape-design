# Red Hill · V3

The original procedural geometry in scene.js is shared by the WebGL2 viewer and Blender. Units are metres. Positive Y points up and positive Z points towards the approach. Blender maps (x, y, z) to (x, −z, y). Each cameras.json row gives eye XYZ, target XYZ and lens in millimetres on a 36 mm sensor.

## Rebuild from studio/

Requires Blender 4.3 with Cycles and glTF support, Node, Python 3 and ImageMagick. Example for a POSIX shell.

```sh
export OUT="$PWD/dist-model" WIDTH=1152 SAMPLES=20 GLB=1 VIEWS=Poolside,Hearth,Pavilion
blender -b -t 6 --python-exit-code 1 -P redhill/render.py
python3 redhill/export.py "$OUT"
npm ci
npm run build
SITE=release python3 verify.py
```

The .blend is the editable master, with grouped geometry and procedural materials. The uncompressed GLB is for interchange. It carries mesh and camera data but cannot reproduce all Cycles shading or the web reflection pass. Regenerating overwrites the export, so save manual edits separately. The website uses the shared procedural source and local WebP stills, without fetching either large model. Perspective crops vary by viewport. The project cover is an AI concept reference. The three labelled views are direct renders of the model.

For a camera link open showroom.html?project=red-hill&view=hearth or use poolside, pavilion or overview. The alternate language paths accept the same parameters. WebGL2 unavailable at load time falls back to the corresponding still for the three detailed views. The original illustration is available from the live scene. The realistic foliage, volumetric weather, and final R3F rendering path remain future work.
