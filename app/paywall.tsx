import React, { useState, useEffect } from 'react';
import { View, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/colors';
import {
  getOfferings,
  purchasePackage,
  restorePurchases,
} from '@/services/purchases';

const FEATURES = [
  { icon: '✦', text: 'HD transformation image' },
  { icon: '◎', text: 'Personalized workout plan' },
  { icon: '▣', text: 'Custom nutrition guide' },
  { icon: '↻', text: 'Unlimited re-generations' },
  { icon: '📊', text: 'Progress tracking' },
];

// Fallback plans when RevenueCat isn't configured
interface PlanOption {
  id: string;
  label: string;
  price: string;
  period: string;
  savings?: string;
  popular?: boolean;
  pkg?: unknown;
}

const FALLBACK_PLANS: PlanOption[] = [
  {
    id: 'weekly',
    label: 'Weekly',
    price: '$6.99',
    period: '/week',
  },
  {
    id: 'annual',
    label: 'Annual',
    price: '$49.99',
    period: '/year',
    savings: 'Save 86%',
    popular: true,
  },
];

export default function PaywallScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedPlan, setSelectedPlan] = useState<string>('annual');
  const [plans, setPlans] = useState<PlanOption[]>(FALLBACK_PLANS);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  // Load real offerings from RevenueCat
  useEffect(() => {
    (async () => {
      const offerings = await getOfferings();
      if (!offerings?.current?.availablePackages?.length) return;

      const rcPlans: PlanOption[] = offerings.current.availablePackages.map(
        (pkg: any, _i: number) => ({
          id: pkg.identifier,
          label: pkg.packageType === 'ANNUAL' ? 'Annual' :
                 pkg.packageType === 'MONTHLY' ? 'Monthly' :
                 pkg.packageType === 'WEEKLY' ? 'Weekly' : pkg.identifier,
          price: pkg.product.priceString,
          period: pkg.packageType === 'ANNUAL' ? '/year' :
                  pkg.packageType === 'MONTHLY' ? '/month' :
                  pkg.packageType === 'WEEKLY' ? '/week' : '',
          popular: pkg.packageType === 'ANNUAL',
          savings: pkg.packageType === 'ANNUAL' ? 'Best value' : undefined,
          pkg,
        }),
      );

      if (rcPlans.length > 0) {
        setPlans(rcPlans);
        // Default to the annual/popular plan
        const popular = rcPlans.find((p) => p.popular);
        if (popular) setSelectedPlan(popular.id);
      }
    })();
  }, []);

  const handlePurchase = async () => {
    const plan = plans.find((p) => p.id === selectedPlan);
    if (!plan?.pkg) {
      // No RevenueCat package — just dismiss (UI-only mode)
      router.back();
      return;
    }

    setPurchasing(true);
    try {
      const result = await purchasePackage(plan.pkg);
      if (result) {
        // Purchase succeeded — dismiss paywall
        router.back();
      }
      // null means user cancelled — stay on paywall
    } catch (e: any) {
      Alert.alert('Purchase failed', e.message ?? 'Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    try {
      const info = await restorePurchases();
      if (info.entitlements.active['pro']) {
        Alert.alert('Restored', 'Your subscription has been restored.');
        router.back();
      } else {
        Alert.alert('No subscription found', 'We couldn\'t find an active subscription.');
      }
    } catch (e: any) {
      Alert.alert('Restore failed', e.message ?? 'Please try again.');
    } finally {
      setRestoring(false);
    }
  };

  const selected = plans.find((p) => p.id === selectedPlan);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 16) }]}>
      {/* Close button */}
      <Pressable
        onPress={() => router.back()}
        style={styles.closeButton}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Text variant="body" color={colors.warmGray}>✕</Text>
      </Pressable>

      {/* Header */}
      <View style={styles.header}>
        <Text variant="label" center style={styles.badge}>
          LIMITED OFFER
        </Text>
        <Text variant="hero" center style={styles.headline}>
          Unlock Your{'\n'}Transformation
        </Text>
        <Text variant="subtext" center>
          Join 127,000+ people who changed their lives
        </Text>
      </View>

      {/* Features */}
      <View style={styles.features}>
        {FEATURES.map((f) => (
          <View key={f.text} style={styles.featureRow}>
            <Text style={styles.featureIcon}>{f.icon}</Text>
            <Text variant="body">{f.text}</Text>
          </View>
        ))}
      </View>

      {/* Plan options */}
      <View style={styles.plans}>
        {plans.map((plan) => (
          <Pressable
            key={plan.id}
            onPress={() => setSelectedPlan(plan.id)}
            style={[
              styles.planCard,
              selectedPlan === plan.id && styles.planCardSelected,
            ]}
          >
            {plan.popular && (
              <View style={styles.popularBadge}>
                <Text variant="caption" color={colors.white} style={styles.popularText}>
                  BEST VALUE
                </Text>
              </View>
            )}
            <View style={styles.planInfo}>
              <Text variant="bodySemiBold">{plan.label}</Text>
              {plan.savings && (
                <Text variant="caption" color={colors.sage}>{plan.savings}</Text>
              )}
            </View>
            <View style={styles.planPrice}>
              <Text variant="title" style={styles.priceText}>{plan.price}</Text>
              <Text variant="caption">{plan.period}</Text>
            </View>
            <View
              style={[
                styles.radio,
                selectedPlan === plan.id && styles.radioSelected,
              ]}
            >
              {selectedPlan === plan.id && <View style={styles.radioDot} />}
            </View>
          </Pressable>
        ))}
      </View>

      {/* CTA */}
      <View style={styles.footer}>
        <Button
          label="Start Free Trial"
          onPress={handlePurchase}
          loading={purchasing}
          disabled={purchasing || restoring}
        />
        <Text variant="caption" center style={styles.terms}>
          3-day free trial, then {selected?.price}{selected?.period}. Cancel anytime.
        </Text>
        <Pressable onPress={handleRestore} disabled={restoring} style={styles.restoreButton}>
          {restoring ? (
            <ActivityIndicator size="small" color={colors.warmGray} />
          ) : (
            <Text variant="caption" center color={colors.warmGray}>
              Restore purchases
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
    paddingHorizontal: 24,
  },
  closeButton: {
    alignSelf: 'flex-end',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.warmWhite,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.sand,
  },
  header: {
    marginTop: 8,
    marginBottom: 24,
    gap: 10,
  },
  badge: {
    color: colors.terracotta,
    letterSpacing: 3,
    marginBottom: 4,
  },
  headline: {
    fontSize: 34,
  },
  features: {
    gap: 14,
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  featureIcon: {
    fontSize: 18,
    color: colors.terracotta,
    width: 24,
    textAlign: 'center',
  },
  plans: {
    gap: 12,
    marginBottom: 24,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: colors.sand,
    position: 'relative',
    overflow: 'hidden',
  },
  planCardSelected: {
    borderColor: colors.terracotta,
    borderWidth: 2,
    backgroundColor: `${colors.blush}25`,
  },
  popularBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: colors.terracotta,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderBottomLeftRadius: 10,
  },
  popularText: {
    fontSize: 10,
    fontWeight: '700',
  },
  planInfo: {
    flex: 1,
    gap: 2,
  },
  planPrice: {
    alignItems: 'flex-end',
    marginRight: 14,
  },
  priceText: {
    fontSize: 22,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.sand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: colors.terracotta,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.terracotta,
  },
  footer: {
    marginTop: 'auto',
    gap: 10,
  },
  terms: {
    color: colors.warmGray,
  },
  restoreButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
});
