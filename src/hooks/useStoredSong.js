import { useCallback, useEffect, useState } from 'react';

const DB_NAME = 'lousiana-cancion';
const STORE = 'canciones';
const KEY = 'nuestra-cancion';
const MAX_BYTES = 40 * 1024 * 1024;

let dbPromise = null;

function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return dbPromise;
}

async function readSong() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db
      .transaction(STORE, 'readonly')
      .objectStore(STORE)
      .get(KEY);
    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(request.error);
  });
}

async function writeSong(song) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite');
    transaction.objectStore(STORE).put(song, KEY);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

async function deleteSong() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite');
    transaction.objectStore(STORE).delete(KEY);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export default function useStoredSong() {
  const [song, setSong] = useState(null);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    readSong()
      .then((saved) => {
        if (active && saved?.blob) setSong(saved);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!song?.blob) {
      setUrl('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(song.blob);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [song]);

  const saveSong = useCallback(async (file) => {
    if (!file) return;
    setError('');
    const looksAudio =
      file.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|aac)$/i.test(file.name);
    if (!looksAudio) {
      setError('Ese archivo no parece ser una canción. Prueba con MP3, M4A, WAV u OGG.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('La canción pesa demasiado. El máximo es 40 MB.');
      return;
    }
    setBusy(true);
    try {
      const record = {
        name: file.name,
        size: file.size,
        type: file.type || 'audio/mpeg',
        blob: file,
      };
      await writeSong(record);
      setSong(record);
    } catch {
      setError('No se pudo guardar la canción en este navegador.');
    } finally {
      setBusy(false);
    }
  }, []);

  const clearSong = useCallback(async () => {
    setError('');
    setBusy(true);
    try {
      await deleteSong();
      setSong(null);
    } catch {
      setError('No se pudo quitar la canción.');
    } finally {
      setBusy(false);
    }
  }, []);

  return { song, url, busy, error, saveSong, clearSong };
}
