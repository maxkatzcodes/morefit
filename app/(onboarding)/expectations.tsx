import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenLayout } from '@/components/ui/ScreenLayout';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/colors';

const DELIVERABLES = [
  {
    icon: '✦',
    title: 'AI Transformation Preview',
    desc: 'See exactly what you\'ll look like',
  },
  {
    icon: '◎',
    title: 'Personalized Workout Plan',
    desc: 'Built for your body and goals',
  },
  {
    icon: '▣',
    title: 'Custom Nutrition Guide',
    desc: 'Meal plans that fit your lifestyle',
  },
];

export default function ExpectationsScreen() {
  const router = useRouter();

  return (
    <ScreenLayout
      footer={
        <Button
          label="Let's do this"
          onPress={() => router.push('/(onboarding)/capture-intro')}
        />
      }
    >
      <View>
        <Text variant="title">
          Here's what we'll{'\n'}create for you
        </Text>
        <Text variant="subtext" style={styles.subtext}>
          Personalized to everything you just told us.
        </Text>
      </View>

      <View style={styles.items}>
        {DELIVERABLES.map((item, i) => (
          <View
            key={item.title}
            style={styles.card}
          >
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>{item.icon}</Text>
            </View>
            <View style={styles.cardText}>
              <Text variant="bodySemiBold">{item.title}</Text>
              <Text variant="caption">{item.desc}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  subtext: {
    marginTop: 8,
    marginBottom: 32,
  },
  items: {
    gap: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.sand,
    gap: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: `${colors.blush}40`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 22,
    color: colors.terracotta,
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
});
