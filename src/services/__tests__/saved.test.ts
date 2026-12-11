import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseSavedId, savedId } from '../../hooks/useSaved';
import { clearAllData, getSaved, toggleSaved } from '../storageService';

beforeEach(() => AsyncStorage.clear());

describe('Saved (reader bookmark)', () => {
  it('saves newest first and removes on a second tap', async () => {
    await toggleSaved(savedId('ayah', 5));
    await toggleSaved(savedId('hadith', 12));
    expect(await getSaved()).toEqual(['hadith:12', 'ayah:5']);
    await toggleSaved('ayah:5');
    expect(await getSaved()).toEqual(['hadith:12']);
  });

  it('quick double taps do not lose a change', async () => {
    await Promise.all([toggleSaved('ayah:1'), toggleSaved('ayah:2')]);
    expect((await getSaved()).sort()).toEqual(['ayah:1', 'ayah:2']);
  });

  it('is wiped by Reset all data', async () => {
    await toggleSaved('ayah:3');
    await clearAllData();
    expect(await getSaved()).toEqual([]);
  });

  it('ignores ids it cannot open', () => {
    expect(parseSavedId('ayah:7')).toEqual({ kind: 'ayah', day: 7 });
    expect(parseSavedId('ayah:31')).toBeNull();
    expect(parseSavedId('dhikr:2')).toBeNull();
  });
});
