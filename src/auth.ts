import { createAuth } from './shared/auth';
const { auth, signIn, ready } = createAuth({
  clientId: '2ffef569-0972-4c39-bf14-217b9c403a9d',
  key: 'vincent-wishlist',
  path: '/wishlist',
  scope: 'openid email offline_access',
  persistent: false,
  deferInitial: false,
  pendingCard: false,
});
export { signIn, ready };
export const db = { auth };
