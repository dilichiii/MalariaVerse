# MalariaVerse

An interactive, browser-based learning atlas for *Plasmodium falciparum*. Explore the parasite's life cycle in a rotatable procedural 3D scene or immersive VR on a compatible headset, compare conceptual parasite clearance curves, and test your understanding.

## Motivation
MalariaVerse connects biomedical education with immersive computing. The goal is to help learners visualize processes that are otherwise difficult to imagine from a static textbook diagram.

## Run locally
No framework, package manager, API key, or headset required.

1. Download or clone this repository.
2. Open `index.html` in a recent desktop or mobile browser that supports WebGL.
3. Alternatively, run `python3 -m http.server 8000` in the repository folder, then open `http://localhost:8000`.

## Immersive WebXR mode

Open the deployed HTTPS site in a headset browser that supports immersive WebXR, or use an HTTPS/localhost development environment with a connected compatible headset. The app checks support using `isSessionSupported("immersive-vr")` and enables the Enter immersive VR button only if supported. Use a controller trigger to advance through the seven stages (wrapping around); squeeze/grip goes to the previous stage. A stationary specimen and readable world-space information panel are rendered for both eyes using the headset’s tracked projection and inverse-view matrices. Look around naturally; no artificial locomotion or camera auto-rotation is applied in VR. Exit through the headset’s system menu or the page’s Exit immersive VR button. The standard browser explorer works when immersive VR is unsupported.

This is a native WebXR feature, not a simulated split-screen mode. No external frameworks or dependencies. See [MDN XRWebGLLayer](https://developer.mozilla.org/en-US/docs/Web/API/XRWebGLLayer).

## Explore
- Seven stages from infectious mosquito bite through development in humans and mosquitoes.
- Interactive WebGL scene: drag to rotate, use +/− to zoom, pause auto-rotation, or use arrow keys when the canvas is focused.
- Resistance lab: compare two explicitly hypothetical exponential curves at adjustable time steps.
- Four-question quiz with immediate feedback and score.

## Technical architecture
- `index.html`: accessible document structure and UI.
- `style.css`: responsive layout, typography, and states.
- `app.js`: stage content, procedural surfaces, shader-based rendering, camera interaction, clearance chart, quiz logic.

The renderer builds meshes from parametric surfaces (ellipsoids, biconcave red-cell approximations, toroidal and crescent forms). Surface normals are calculated by finite differences, and a vertex shader applies rotation and perspective. A fragment shader adds directional lighting, specular highlights, and rim lighting. The clearance chart uses Canvas 2D; the two illustrative curves are 100e^(-0.49t) and 100e^(-0.23t), with dimensionless time. The parameters are invented teaching values and are not fitted to clinical data.

## Scientific scope and limitations
- Models are schematic, not drawn to scale, and depict parasite morphology in a simplified manner. The ring and schizont scenes overlay the parasite for visibility rather than simulate a transparent cell.
- The atlas is about *P. falciparum* specifically, not every *Plasmodium* species.
- Artemisinin partial resistance can manifest as delayed clearance and increased early ring-stage survival; this does not inherently imply failure of combination therapy. The lab is not a treatment model, dosing calculator, clinical predictor, or experimental protocol.
- Immersive VR is implemented using WebXR. Augmented reality is not implemented. Actual headset compatibility and performance still need physical-device validation; better biological geometry and expert review remain future milestones.
- JavaScript syntax, UI logic, and the XR session lifecycle were checked with dependency-free mocked tests. These do not validate headset rendering or real controller hardware. Test the deployed HTTPS site on the target headset before presenting it.

## Scientific references
- [CDC DPDx — Malaria and life cycle](https://www.cdc.gov/dpdx/malaria/)
- [WHO — Artemisinin partial resistance](https://www.who.int/news-room/questions-and-answers/item/artemisinin-resistance)
- [WHO — Molecular markers of antimalarial drug resistance](https://www.who.int/tools/compendium-of-molecular-markers-for-antimalarial-drug-resistance/results)

## Roadmap
- Improve the parasite models with expert feedback.
- Add explanatory annotations and a higher-fidelity visualization of the ring stage.
- Validate WebXR on physical headsets; improve the spatial interface and add optional accessibility controls.
- Test with nursing students and collect usability feedback.

## Run tests

Run `node --check app.js`, `node test-ui.cjs`, and `node test-xr.cjs`. The mocked XR test verifies support detection, creation of an immersive session, per-eye viewport rendering, stage navigation, and desktop restoration.

## Publish to GitHub Pages
Create a new repository named `malariaverse`, upload the contents of this folder to its root, and commit. In repository Settings → Pages, select “Deploy from a branch,” choose main and /(root), then Save. GitHub will show the deployed site URL when it is ready.

## Portfolio integrity
This is an independent educational prototype, not pre-development of a hackathon submission. Review the code, run the project, make your own changes, and accurately describe your contributions and any AI assistance when presenting it.
