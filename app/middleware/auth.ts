// app/middleware/auth.ts
import { Context } from '@nuxt/types';

export default function ({ store, redirect }: Context) {
  if (!store.state.auth || !store.state.auth.loggedIn) {
    return redirect('/login');
  }
}
