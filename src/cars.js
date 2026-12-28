/**
 * MIATA RUN — Cars Barrel Module
 *
 * Re-exports car metadata/physics (carData.js) and Canvas 2D renderers (carRenderer.js)
 * so existing callers keep a clean, single import surface.
 */

export { CARS, getCarById } from './carData.js';
export { drawPlayerCar, drawGaragePreview } from './carRenderer.js';
