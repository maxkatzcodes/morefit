import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/colors';

const TESTIMONIALS = [
  {
    quote: '"I couldn\'t believe how accurate it was. Seeing my future self was the push I needed."',
    name: 'Sarah M.',
    detail: 'Lost 24 lbs in 12 weeks',
  },
  {
    quote: '"This is the only app that actually motivated me to stick with it."',
    name: 'James K.',
    detail: 'Built 8 lbs of muscle',
  },
  {
    quote: '"I showed my friends and they all downloaded it immediately."',
    name: 'Priya R.',
    detail: 'Complete body recomposition',
  },
];

export default function ProofScreen() {
  const router = useRouter();

  return (
    <ScreenLayout
      footer={
        <Button
          label="Continue"
          onPress={() => router.push('/(onboarding)/goal')}
        />
      }
    >
      <View>
        <Text variant="title" center>
          Join 127,000+ people{'\n'}transforming their lives
        </Text>
      </View>

      <View style={styles.rating}>
        <View style={styles.stars}>
          {[...Array(5)].map((_, i) => (
            <Text key={i} style={styles.star}>★</Text>
          ))}
        </View>
        <Text variant="subtext">4.9 average rating</Text>
      </View>

      <View style={styles.testimonials}>
        {TESTIMONIALS.map((t, i) => (
          <View
            key={t.name}
            style={styles.card}
          >
            <Text variant="body" style={styles.quote}>{t.quote}</Text>
            <View style={styles.cardFooter}>
              <Text variant="bodySemiBold" style={styles.name}>{t.name}</Text>
              <Text variant="caption" color={colors.sage}>{t.detail}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  rating: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 28,
    gap: 6,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  star: {
    fontSize: 20,
    color: colors.terracotta,
  },
  testimonials: {
    gap: 14,
  },
  card: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.sand,
  },
  quote: {
    fontStyle: 'italic',
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 14,
  },
});
