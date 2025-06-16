// middleware/auth.js
export default function ({ store, redirect, route }) {
  // ধরুন, ইউজার সাইনআপ করলে store.state.auth.loggedIn true হয়
  // আপনি যদি localStorage ব্যবহার করেন, তাহলে সেখানে চেক করুন

  // যদি ইউজার লগইন না করে থাকে, তাহলে রিডাইরেক্ট করুন
  if (!store.state.auth.loggedIn) {
    // শুধু /blog বা /blog/* পাথ হলে ব্লক করবেন
    if (route.path.startsWith('/blog')) {
      return redirect('/signup') // সাইনআপ পেজে পাঠিয়ে দিন
    }
  }
}
