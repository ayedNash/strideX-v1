# Product model integration

The shipped interactive model is an exterior illustration made from a curved shield surface and tubular frame geometry. Its component markers identify visible shapes in that illustration. The optical and electronic layouts remain unverified. An exploded view is disabled because the project contains no approved component assembly.

## Replace the product model

1. Inspect the approved CAD export in Blender. Verify proportions, material assignments, orientation, object names, UVs, texture permissions and any confidential geometry. Orient the front towards positive Z and the top towards positive Y. Preserve an unmodified source copy outside the public website.
2. Export a self-contained GLB 2.0 with embedded textures to `public/models/stridex.glb`. Use standard glTF PBR materials, PNG or JPEG textures and uncompressed mesh data for local decoding. Aim for 2–5 MB with 1024–2048 px textures. The viewer does not download external decoders or HDR maps.
3. Run `npm run build`. Vite detects the file at build time. The live scene now uses the approved model and centers it with uniform scaling. Restart Vite after adding the first model during development.
4. Inspect every camera view, lens finish and frame detail. The viewer sets the normalized model width to 2.4 scene units. Record coordinates in that centered, uniformly scaled space under `modelPosition` in `src/three/product.ts`. Record verified mesh names under `meshName` where available. Until these coordinates are supplied the approved model has no pins. The HTML guide stays available.
5. Update the component descriptions with approved facts. Replace the independent poster image and its caption only after an approved render is supplied. Review keyboard, touch, low-power and WebGL-disabled experiences before release.
6. When an approved multi-part model becomes available, verify its mesh-to-component mapping, directions of separation and original local transforms in Blender before adding exploded-view controls. Named meshes alone do not establish which internal components can be published.

The studio environment is generated locally. Camera presets, zoom, rotation and pins are keyboard-accessible. Drag rotation on touch devices is opt-in to preserve page scrolling. A context loss or loader error returns visitors to the image and component descriptions; retrying clears the model loader cache.
