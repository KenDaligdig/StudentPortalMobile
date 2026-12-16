import * as SecureStore from 'expo-secure-store';

const API = 'http://192.168.137.161:8000/api';
let onExpired = () => {};
export const setOnExpired = (fn) => { onExpired = fn; };

export async function api(path, method = 'GET', body) {
  const token = await SecureStore.getItemAsync('token');
  const res = await fetch(API + path, {
    method,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }
  if (res.status === 401 && token) onExpired();
  if (!res.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}