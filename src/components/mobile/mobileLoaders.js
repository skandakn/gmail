export const loadMobileComposeSheet = () => import('./MobileComposeSheet');
export const loadMobileDrawer = () => import('./MobileDrawer');
export const loadMobileMeetView = () => import('./MobileMeetView');
export const loadMobileSearchOverlay = () => import('./MobileSearchOverlay');
export const loadMobileSettingsSheet = () => import('./MobileSettingsSheet');
export const loadMobileThreadView = () => import('./MobileThreadView');

/**
 * Warms mobile interactive overlays on idle so taps after first paint are instant.
 */
export function preloadMobileInteractiveChunks() {
  loadMobileDrawer();
  loadMobileSearchOverlay();
  loadMobileComposeSheet();
  loadMobileSettingsSheet();
}
