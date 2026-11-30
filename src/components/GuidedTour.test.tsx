import React from 'react';
import { Modal, Text } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GuidedTourProvider, tourStorageKey, useGuidedTour, useTourTabNavigator } from './GuidedTour';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('../theme', () => ({
  useThemedStyles: (factory: (colors: unknown) => unknown) =>
    factory(jest.requireActual('../theme/colors').lightColors),
}));

const steps = [
  { title: 'Hoş geldin', body: 'Tanıyalım' },
  { tab: 'AdayEgitim', title: 'Başvurularım', body: 'Programların' },
  { title: 'Hazırsın', body: 'Bitti' },
];
const labels = { next: 'İleri', back: 'Geri', done: 'Başla' };
const key = tourStorageKey('candidate', 'user-1');

let tree: ReactTestRenderer;
let opened: string[];
const TabBar = () => {
  useTourTabNavigator(tab => opened.push(tab));
  return null;
};
let replay: ReturnType<typeof useGuidedTour>;
const Replay = () => {
  replay = useGuidedTour();
  return null;
};
const mount = async () => {
  await act(async () => {
    tree = create(
      <GuidedTourProvider storageKey={key} steps={steps} labels={labels}>
        <TabBar />
        <Replay />
      </GuidedTourProvider>,
    );
  });
  // Storage read, then the start delay, then the step measurement.
  for (let i = 0; i < 3; i += 1)
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
};
const texts = () => tree.root.findAllByType(Text).map(node => node.props.children);
const press = async (label: string) => {
  const button = tree.root
    .findAllByProps({ accessibilityRole: 'button' })
    .find(node => node.findAllByType(Text).some(text => text.props.children === label));
  if (!button) throw new Error(`No ${label} button`);
  await act(async () => {
    button.props.onPress();
  });
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
};

beforeEach(async () => {
  jest.useFakeTimers();
  opened = [];
  await AsyncStorage.clear();
});
afterEach(() => {
  act(() => tree?.unmount());
  jest.useRealTimers();
});

it('opens on first sign-in, walks through tabs and cannot be skipped', async () => {
  await mount();
  expect(tree.root.findByType(Modal).props.visible).toBe(true);
  expect(texts()).toEqual(expect.arrayContaining(['1 / 3', 'Hoş geldin', 'İleri']));
  // The only way out is forward; the back button does nothing on the first step.
  expect(texts()).not.toContain('Geri');
  tree.root.findByType(Modal).props.onRequestClose();
  expect(tree.root.findByType(Modal).props.visible).toBe(true);

  await press('İleri');
  expect(opened).toEqual(['AdayEgitim']);
  expect(texts()).toEqual(expect.arrayContaining(['2 / 3', 'Başvurularım', 'Geri']));
  await press('İleri');
  expect(texts()).toEqual(expect.arrayContaining(['3 / 3', 'Başla']));
  expect(await AsyncStorage.getItem(key)).toBeNull();

  await press('Başla');
  expect(tree.root.findByType(Modal).props.visible).toBe(false);
  expect(await AsyncStorage.getItem(key)).not.toBeNull();
});

it('stays closed once finished and can be replayed on request', async () => {
  await AsyncStorage.setItem(key, '2026-11-30T10:00:00.000Z');
  await mount();
  expect(tree.root.findByType(Modal).props.visible).toBe(false);
  await act(async () => {
    replay?.start();
  });
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(tree.root.findByType(Modal).props.visible).toBe(true);
  expect(texts()).toContain('Hoş geldin');
});
