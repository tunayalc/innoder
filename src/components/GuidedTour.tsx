import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  useWindowDimensions,
  View,
  ViewStyle,
  type StyleProp,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useThemedStyles, type AppColors } from '../theme';

export type TourStep = {
  /** Registered target to spotlight; without one the card is centred. */
  target?: string;
  /** Tab to open before the step, so the user sees the screen being explained. */
  tab?: string;
  title: string;
  body: string;
};

type Rect = { x: number; y: number; width: number; height: number };

type TourApi = {
  register: (id: string, node: View | null) => void;
  setTabNavigator: (go: ((tab: string) => void) | null) => void;
  start: () => void;
};

const TourContext = createContext<TourApi | null>(null);
const SETTLE_MS = 450;
const PAD = 8;
const RADIUS = 20;
const DIM = 'rgba(10, 10, 25, 0.72)';

export const tourStorageKey = (role: string, userId: string) =>
  `inno_guided_tour_v1_${role}_${userId}`;

/** Replays the tour, e.g. from a "show the guide again" row. */
export const useGuidedTour = () => useContext(TourContext);

/** Ref callback that makes any view a spotlight target. */
export const useTourTarget = (id: string) => {
  const tour = useContext(TourContext);
  return useCallback((node: View | null) => tour?.register(id, node), [id, tour]);
};

export const TourTarget: React.FC<{
  id: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}> = ({ id, style, children }) => {
  const ref = useTourTarget(id);
  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
};

/**
 * Walks a new user through the app on first sign-in. The tour cannot be
 * skipped: it only ends on the last step, and is then remembered per account
 * on this device.
 */
export const GuidedTourProvider: React.FC<{
  storageKey?: string;
  steps: TourStep[];
  labels: { next: string; back: string; done: string };
  children: React.ReactNode;
}> = ({ storageKey, steps, labels, children }) => {
  const targets = useRef(new Map<string, View>());
  const goToTab = useRef<((tab: string) => void) | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!storageKey) return;
    let cancelled = false;
    AsyncStorage.getItem(storageKey)
      .then(done => {
        if (!cancelled && !done) setTimeout(() => !cancelled && setIndex(0), SETTLE_MS);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  // Steps are rebuilt on every parent render; only a new index moves the tour.
  const stepsRef = useRef(steps);
  stepsRef.current = steps;
  const step = index === null ? undefined : steps[index];
  useEffect(() => {
    const current = index === null ? undefined : stepsRef.current[index];
    if (!current) return;
    let cancelled = false;
    setReady(false);
    if (current.tab) goToTab.current?.(current.tab);
    const timer = setTimeout(() => {
      const node = current.target ? targets.current.get(current.target) : undefined;
      const show = (next: Rect | null) => {
        if (cancelled) return;
        setRect(next);
        setReady(true);
      };
      if (!node) return show(null);
      node.measureInWindow((x, y, width, height) =>
        show(width > 0 && height > 0 ? { x, y, width, height } : null),
      );
    }, current.tab ? SETTLE_MS : 60);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [index]);

  const finish = useCallback(() => {
    setIndex(null);
    setRect(null);
    if (storageKey)
      AsyncStorage.setItem(storageKey, new Date().toISOString()).catch(() => undefined);
  }, [storageKey]);

  const api = useMemo<TourApi>(
    () => ({
      register: (id, node) => {
        if (node) targets.current.set(id, node);
        else targets.current.delete(id);
      },
      setTabNavigator: go => {
        goToTab.current = go;
      },
      start: () => setIndex(0),
    }),
    [],
  );

  return (
    <TourContext.Provider value={api}>
      {children}
      <Modal
        visible={index !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        // The guide is required; the hardware back button does not close it.
        onRequestClose={() => undefined}
      >
        {step && ready ? (
          <TourOverlay
            step={step}
            rect={rect}
            position={`${(index ?? 0) + 1} / ${steps.length}`}
            last={index === steps.length - 1}
            labels={labels}
            onBack={index ? () => setIndex(index - 1) : undefined}
            onNext={() =>
              index === steps.length - 1 ? finish() : setIndex((index ?? 0) + 1)
            }
          />
        ) : (
          // Stay dimmed while the next tab opens, so the screen does not flash.
          <View style={fixed.dimmed} />
        )}
      </Modal>
    </TourContext.Provider>
  );
};

/** Lets the tab bar hand the tour a way to switch tabs. */
export const useTourTabNavigator = (go: (tab: string) => void) => {
  const tour = useContext(TourContext);
  const latest = useRef(go);
  latest.current = go;
  useEffect(() => {
    tour?.setTabNavigator(tab => latest.current(tab));
    return () => tour?.setTabNavigator(null);
  }, [tour]);
};

const TourOverlay: React.FC<{
  step: TourStep;
  rect: Rect | null;
  position: string;
  last: boolean;
  labels: { next: string; back: string; done: string };
  onBack?: () => void;
  onNext: () => void;
}> = ({ step, rect, position, last, labels, onBack, onNext }) => {
  const styles = useThemedStyles(createStyles);
  const { width, height } = useWindowDimensions();
  // A border as wide as the screen is enough to cover it; larger layers fail to draw on iOS.
  const MASK = Math.max(width, height);
  const hole = rect && {
    x: Math.max(rect.x - PAD, 0),
    y: Math.max(rect.y - PAD, 0),
    width: Math.min(rect.width + PAD * 2, width),
    height: rect.height + PAD * 2,
  };
  // Put the card on the side of the spotlight with more room.
  const below = hole ? hole.y + hole.height / 2 < height / 2 : false;
  const cardPosition: ViewStyle = !hole
    ? { top: height * 0.3 }
    : below
    ? { top: hole.y + hole.height + 14 }
    : { bottom: height - hole.y + 14 };

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      {hole ? (
        <>
          {/* One thick rounded border dims everything except a rounded hole. */}
          <View
            pointerEvents="none"
            style={[
              styles.mask,
              {
                borderWidth: MASK,
                borderRadius: MASK + RADIUS,
                top: hole.y - MASK,
                left: hole.x - MASK,
                width: hole.width + MASK * 2,
                height: hole.height + MASK * 2,
              },
            ]}
          />
          <View pointerEvents="none" style={[styles.ring, { top: hole.y, left: hole.x, width: hole.width, height: hole.height }]} />
        </>
      ) : (
        <View style={[styles.dim, StyleSheet.absoluteFill]} />
      )}
      <View style={[styles.card, cardPosition]} accessibilityLiveRegion="polite">
        <Text style={styles.position}>{position}</Text>
        <Text accessibilityRole="header" style={styles.title}>
          {step.title}
        </Text>
        <Text style={styles.body}>{step.body}</Text>
        <View style={styles.actions}>
          {onBack ? (
            <Pressable accessibilityRole="button" onPress={onBack} style={styles.secondary} hitSlop={6}>
              <Text style={styles.secondaryText}>{labels.back}</Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" onPress={onNext} style={styles.primary} hitSlop={6}>
            <Text style={styles.primaryText}>{last ? labels.done : labels.next}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const fixed = StyleSheet.create({
  dimmed: { ...StyleSheet.absoluteFillObject, backgroundColor: DIM },
});

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    dim: { position: 'absolute', backgroundColor: DIM } as ViewStyle,
    mask: {
      position: 'absolute',
      borderColor: DIM,
    } as ViewStyle,
    ring: {
      position: 'absolute',
      borderRadius: RADIUS,
      borderWidth: 3,
      borderColor: colors.primary,
    } as ViewStyle,
    card: {
      position: 'absolute',
      left: 16,
      right: 16,
      maxWidth: 520,
      alignSelf: 'center',
      backgroundColor: colors.cardBg,
      borderRadius: 22,
      padding: 20,
      gap: 8,
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 8 },
      elevation: 12,
    } as ViewStyle,
    position: { fontSize: 12, fontWeight: '700', color: colors.primaryText, letterSpacing: 0.6 } as TextStyle,
    title: { fontSize: 19, fontWeight: '700', color: colors.textPrimary } as TextStyle,
    body: { fontSize: 15, lineHeight: 22, color: colors.textSecondary } as TextStyle,
    actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 8 } as ViewStyle,
    primary: {
      backgroundColor: colors.primary,
      borderRadius: 999,
      paddingHorizontal: 22,
      paddingVertical: 12,
    } as ViewStyle,
    primaryText: { color: colors.white, fontWeight: '700', fontSize: 15 } as TextStyle,
    secondary: {
      borderRadius: 999,
      paddingHorizontal: 18,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: colors.borderMedium,
    } as ViewStyle,
    secondaryText: { color: colors.textPrimary, fontWeight: '600', fontSize: 15 } as TextStyle,
  });
