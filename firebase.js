// @ts-nocheck
// Firebase Auth (Google + Email/Password) и Firestore для синхронизации между устройствами.
// Подключается динамически с официального CDN Firebase, без бандлера.
// Конфиг Web-приложения Firebase (публичные идентификаторы клиента, доступ защищён Firestore Rules)
export const FIREBASE_CONFIG = globalThis.__FIREBASE_CONFIG__ || {
    apiKey: 'AIzaSyAyRBrHVWjMipafeW8k51Xb7AI3y3aFAk8',
    authDomain: 'subcheck78-58998.firebaseapp.com',
    projectId: 'subcheck78-58998',
    storageBucket: 'subcheck78-58998.firebasestorage.app',
    messagingSenderId: '57469628939',
    appId: '1:57469628939:web:95bc45c7285b7bc9d20d0e',
};
export function isFirebaseConfigured() {
    return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
}
const CDN = 'https://www.gstatic.com/firebasejs/11.0.2/';
const dynImport = (url) => (new Function('u', 'return import(u)'))(url);
let sdkPromise = null;
let cachedSdk = null;
let currentUid = null;
export function getCurrentUid() {
    return currentUid;
}
async function getSdk() {
    if (!isFirebaseConfigured())
        throw new Error('Firebase не настроен');
    if (cachedSdk)
        return cachedSdk;
    if (!sdkPromise) {
        sdkPromise = (async () => {
            const [appMod, authMod, fsMod] = await Promise.all([
                dynImport(CDN + 'firebase-app.js'),
                dynImport(CDN + 'firebase-auth.js'),
                dynImport(CDN + 'firebase-firestore.js'),
            ]);
            const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
            const auth = authMod.getAuth(app);
            const db = fsMod.getFirestore(app);
            cachedSdk = { authMod, fsMod, auth, db };
            return cachedSdk;
        })();
    }
    return sdkPromise;
}
export function subscribeAuth(cb) {
    let unsub = () => { };
    let active = true;
    getSdk()
        .then(({ authMod, auth }) => {
        if (!active)
            return;
        // Обрабатываем возврат после signInWithRedirect (если сработал фолбэк)
        authMod.getRedirectResult(auth).catch(() => { });
        unsub = authMod.onAuthStateChanged(auth, (u) => {
            currentUid = u ? u.uid : null;
            cb(u ? { uid: u.uid, email: u.email, displayName: u.displayName } : null);
        });
    })
        .catch(() => {
        if (active)
            cb(null);
    });
    return () => {
        active = false;
        unsub();
    };
}
export async function signInGoogle() {
    // Важно для iOS Safari: вызываем signInWithPopup синхронно в клике, без лишнего await до открытия окна
    const sdk = cachedSdk || (await getSdk());
    const { authMod, auth } = sdk;
    const provider = new authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
        await authMod.signInWithPopup(auth, provider);
    }
    catch (err) {
        const code = err?.code || '';
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
            await authMod.signInWithRedirect(auth, provider);
            return;
        }
        throw err;
    }
}
export async function signInEmail(email, password) {
    const { authMod, auth } = await getSdk();
    await authMod.signInWithEmailAndPassword(auth, email.trim(), password);
}
export async function signUpEmail(email, password) {
    const { authMod, auth } = await getSdk();
    await authMod.createUserWithEmailAndPassword(auth, email.trim(), password);
}
export async function signOutUser() {
    const { authMod, auth } = await getSdk();
    await authMod.signOut(auth);
    currentUid = null;
}
export async function loadUserDoc(uid) {
    const { fsMod, db } = await getSdk();
    const snap = await fsMod.getDoc(fsMod.doc(db, 'users', uid));
    return snap.exists() ? snap.data() : null;
}
export async function saveUserDoc(uid, data) {
    const { fsMod, db } = await getSdk();
    await fsMod.setDoc(fsMod.doc(db, 'users', uid), data);
}
export function formatAuthError(err) {
    const code = err?.code || '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        return 'Неверная почта или пароль';
    }
    if (code === 'auth/email-already-in-use')
        return 'Аккаунт с такой почтой уже существует';
    if (code === 'auth/weak-password')
        return 'Пароль должен быть не короче 6 символов';
    if (code === 'auth/invalid-email')
        return 'Проверьте формат почты';
    if (code === 'auth/popup-closed-by-user')
        return 'Окно входа закрыто. В Safari на iPhone разрешите всплывающие окна или войдите по почте и паролю ниже';
    if (code === 'auth/unauthorized-domain')
        return 'Домен не добавлен в Firebase → Authentication → Authorized domains';
    return err instanceof Error ? err.message : 'Не удалось войти';
}
