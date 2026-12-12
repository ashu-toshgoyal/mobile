import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import { useColorScheme } from 'react-native';

import { getTheme } from './theme';

import {
    loadAppearance,
    saveAppearance,
} from './storage';

// ======================================================
// THEME CONTEXT
// ======================================================

const ThemeContext = createContext(null);

const VALID_MODES = [
    'light',
    'dark',
    'system',
];

// ======================================================
// THEME PROVIDER
// ======================================================

export function ThemeProvider({ children }) {

    const systemScheme = useColorScheme();

    const [preference, setPreference] =
        useState('system');

    const [ready, setReady] =
        useState(false);

    const [storageError, setStorageError] =
        useState(null);

    const preferenceRef = useRef('system');

    const revision = useRef(0);

    const writeQueue = useRef(
        Promise.resolve()
    );

    // ====================================================
    // RESTORE SAVED PREFERENCE
    // ====================================================

    useEffect(() => {

        let active = true;

        const initialRevision = revision.current;

        loadAppearance()
            .then(value => {

                if (!active) return;

                if (revision.current === initialRevision) {

                    preferenceRef.current = value;

                    setPreference(value);

                }

            })
            .finally(() => {

                if (active) {
                    setReady(true);
                }

            });

        return () => {
            active = false;
        };

    }, []);

    // ====================================================
    // RESOLVE CURRENT APPEARANCE
    // ====================================================

    const mode =
        preference === 'system'
            ? systemScheme === 'dark'
                ? 'dark'
                : 'light'
            : preference;

    const theme = getTheme(mode);

    // ====================================================
    // CHANGE APPEARANCE
    // ====================================================

    const setAppearance = useCallback(value => {

        if (!VALID_MODES.includes(value)) {
            return;
        }

        revision.current++;

        const currentRevision = revision.current;

        preferenceRef.current = value;

        setPreference(value);

        setStorageError(null);

        // Serialize storage writes so rapid toggling
        // cannot save an outdated preference.

        writeQueue.current = writeQueue.current

            .catch(() => { })

            .then(() => saveAppearance(value))

            .catch(() => {

                if (revision.current === currentRevision) {

                    setStorageError(
                        'Appearance preference could not be saved.'
                    );

                }

            });

    }, []);

    // ====================================================
    // INSTANT TOGGLE
    // ====================================================

    const toggleTheme = useCallback(() => {

        const current =
            preferenceRef.current === 'system'
                ? systemScheme === 'dark'
                    ? 'dark'
                    : 'light'
                : preferenceRef.current;

        setAppearance(
            current === 'dark'
                ? 'light'
                : 'dark'
        );

    }, [systemScheme, setAppearance]);

    const followSystem = useCallback(() => {

        setAppearance('system');

    }, [setAppearance]);

    // ====================================================
    // CONTEXT VALUE
    // ====================================================

    const value = useMemo(() => ({

        ...theme,

        preference,

        ready,

        storageError,

        setAppearance,

        toggleTheme,

        followSystem,

    }), [

        theme,

        preference,

        ready,

        storageError,

        setAppearance,

        toggleTheme,

        followSystem,

    ]);

    return (

        <ThemeContext.Provider value={value}>

            {children}

        </ThemeContext.Provider>

    );

}

// ======================================================
// THEME HOOK
// ======================================================

export function useTheme() {

    const context = useContext(ThemeContext);

    if (!context) {

        throw new Error(
            'useTheme must be used inside ThemeProvider.'
        );

    }

    return context;

}