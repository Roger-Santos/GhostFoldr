// app/index.tsx
import { Redirect } from 'expo-router';
import { useStore } from '../src/store';
import { LockScreen } from '../src/screens/LockScreen';

export default function Index() {
  const { isFirstLaunch, isUnlocked } = useStore();

  if (isFirstLaunch) return <Redirect href="/setup" />;
  if (isUnlocked) return <Redirect href="/home" />;

  return <LockScreen />;
}
