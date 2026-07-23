import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Buggy from '@/components/Buggy';

type BuggyColorName =
  | 'Red'
  | 'Blue'
  | 'Green'
  | 'Yellow'
  | 'White'
  | 'Black'
  | 'Other';

const STORAGE_KEY = 'punch-buggy-counts';

const buggyColors: {
  name: BuggyColorName;
  color: string;
  split?: boolean;
}[] = [
  { name: 'Red', color: '#C9473D' },
  { name: 'Blue', color: '#3976A8' },
  { name: 'Green', color: '#5B7F55' },
  { name: 'Yellow', color: '#E5B93F' },
  { name: 'White', color: '#F1EFE8' },
  { name: 'Black', color: '#292929' },
  { name: 'Other', color: '#292929', split: true },
];

const initialCounts: Record<BuggyColorName, number> = {
  Red: 0,
  Blue: 0,
  Green: 0,
  Yellow: 0,
  White: 0,
  Black: 0,
  Other: 0,
};

export default function HomeScreen() {
  const [counts, setCounts] = useState(initialCounts);
  const [hasLoadedSavedCounts, setHasLoadedSavedCounts] = useState(false);

  const [activePunch, setActivePunch] =
    useState<BuggyColorName | null>(null);

  const punchScale = useRef(new Animated.Value(0)).current;
  const punchOpacity = useRef(new Animated.Value(0)).current;
  const shakeX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    async function loadSavedCounts() {
      try {
        const savedCounts = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedCounts) {
          const parsedCounts = JSON.parse(savedCounts);

          setCounts({
            ...initialCounts,
            ...parsedCounts,
          });
        }
      } catch (error) {
        console.log('Could not load saved punch counts:', error);
      } finally {
        setHasLoadedSavedCounts(true);
      }
    }

    loadSavedCounts();
  }, []);

  useEffect(() => {
    if (!hasLoadedSavedCounts) {
      return;
    }

    async function saveCounts() {
      try {
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(counts)
        );
      } catch (error) {
        console.log('Could not save punch counts:', error);
      }
    }

    saveCounts();
  }, [counts, hasLoadedSavedCounts]);

  const total = buggyColors.reduce(
    (sum, buggy) => sum + (counts[buggy.name] ?? 0),
    0
  );

  function addPunch(colorName: BuggyColorName) {
    setCounts((currentCounts) => ({
      ...currentCounts,
      [colorName]: (currentCounts[colorName] ?? 0) + 1,
    }));

    // Stop any animation currently running.
    punchScale.stopAnimation();
    punchOpacity.stopAnimation();
    shakeX.stopAnimation();

    // Force the graphic to remount, even when the same buggy
    // is tapped repeatedly very quickly.
    setActivePunch(null);

    punchScale.setValue(0.3);
    punchOpacity.setValue(1);
    shakeX.setValue(0);

    requestAnimationFrame(() => {
      setActivePunch(colorName);

      Animated.parallel([
        Animated.sequence([
          Animated.timing(shakeX, {
            toValue: -8,
            duration: 45,
            useNativeDriver: true,
          }),
          Animated.timing(shakeX, {
            toValue: 8,
            duration: 55,
            useNativeDriver: true,
          }),
          Animated.timing(shakeX, {
            toValue: -5,
            duration: 45,
            useNativeDriver: true,
          }),
          Animated.timing(shakeX, {
            toValue: 4,
            duration: 45,
            useNativeDriver: true,
          }),
          Animated.timing(shakeX, {
            toValue: 0,
            duration: 45,
            useNativeDriver: true,
          }),
        ]),

        Animated.spring(punchScale, {
          toValue: 1.2,
          friction: 4,
          tension: 130,
          useNativeDriver: true,
        }),

        Animated.sequence([
          Animated.delay(300),
          Animated.timing(punchOpacity, {
            toValue: 0,
            duration: 220,
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => {
        setActivePunch(null);
      });
    });
  }

  function resetCounts() {
    Alert.alert(
      'Reset all punches?',
      'This will set every Punch Buggy tally back to zero.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(STORAGE_KEY);
            } catch (error) {
              console.log('Could not clear saved punch counts:', error);
            }

            setCounts({ ...initialCounts });
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>PUNCH BUGGY</Text>

      <Text style={styles.total}>
        {total} {total === 1 ? 'PUNCH' : 'PUNCHES'}
      </Text>

      <View style={styles.grid}>
        {buggyColors.map((buggy) => {
          const isActive = activePunch === buggy.name;

          return (
            <Pressable
              key={buggy.name}
              style={[
                styles.buggyButton,
                buggy.name === 'Other' && styles.otherButton,
              ]}
              onPress={() => addPunch(buggy.name)}
            >
              <View style={styles.buggyWrapper}>
                <Animated.View
                  style={{
                    transform: [
                      {
                        translateX: isActive ? shakeX : 0,
                      },
                    ],
                  }}
                >
                  <Buggy
                    color={buggy.color}
                    split={buggy.split}
                    width={135}
                  />
                </Animated.View>

                {isActive && (
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.punchGraphic,
                      {
                        opacity: punchOpacity,
                        transform: [
                          { scale: punchScale },
                          { rotate: '-10deg' },
                        ],
                      },
                    ]}
                  >
                    <Text style={styles.punchText}>PUNCH!</Text>
                  </Animated.View>
                )}
              </View>

              <Text style={styles.label}>
                {buggy.name.toUpperCase()}
              </Text>

              <Text style={styles.count}>
                {counts[buggy.name] ?? 0}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        style={styles.resetButton}
        onPress={resetCounts}
      >
        <Text style={styles.resetText}>RESET COUNTS</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F3E8',
    alignItems: 'center',
    paddingTop: 115,
    paddingHorizontal: 20,
  },

  title: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -1,
    color: '#292929',
  },

  total: {
    fontSize: 20,
    color: '#292929',
    marginTop: 8,
    marginBottom: 22,
  },

  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  buggyButton: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 17,
  },

  otherButton: {
    width: '100%',
    marginBottom: 10,
  },

  buggyWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },

  punchGraphic: {
    position: 'absolute',
    top: -4,
    right: -16,
    backgroundColor: '#E5B93F',
    borderColor: '#292929',
    borderWidth: 3,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },

  punchText: {
    color: '#C9473D',
    fontSize: 19,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: -1,
  },

  label: {
    fontSize: 15,
    fontWeight: '700',
    color: '#292929',
    marginTop: 2,
  },

  count: {
    fontSize: 18,
    color: '#292929',
    marginTop: 2,
  },

  resetButton: {
    marginTop: 'auto',
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginBottom: 28,
  },

  resetText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#77736A',
  },
});