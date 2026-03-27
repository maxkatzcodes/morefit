// Purchases service — stubbed for Expo Go compatibility.
// react-native-purchases requires native code. When you move to a
// development build, swap this back to the real RevenueCat SDK.

export function configurePurchases(): void {
  console.log('[Purchases] Stubbed — no native module in Expo Go');
}

export async function getOfferings(): Promise<any> {
  return null;
}

export async function purchasePackage(_pkg: unknown): Promise<null> {
  return null;
}

export async function restorePurchases(): Promise<{ entitlements: { active: Record<string, never> } }> {
  return { entitlements: { active: {} } };
}

export async function checkProAccess(): Promise<boolean> {
  return false;
}
