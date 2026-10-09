import { TextInput, Pressable, Image, Text, View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import React, { useState } from 'react';
import { useFonts } from 'expo-font';
import Signup from './Signup';
import Leaderboard from './Home/Leaderboard';
import TestSubmission from './Home/TestSubmission';
import MapScreen from './Home/Match/Map';
// import Mission from './Home/Match/Mission';
import Pregame from './Home/Match/Pregame';
import { useAuth } from '../lib/useAuth';
import { signInWithUsername } from '../lib/usernameAuth';


interface LoginProps {
    onCreateAccount: () => void;
    onViewLeaderboards: () => void;
    onViewMap: () => void;
    onTestSubmission: () => void;
    onViewPregame: () => void;
    sessionError: string | null;
}

const Login: React.FC<LoginProps> = ({ onCreateAccount, onViewLeaderboards, onViewMap, onTestSubmission, onViewPregame, sessionError }) => {
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [authError, setAuthError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleLogin = async () => {
        if (submitting) return;
        setAuthError(null);
        if (!username.trim() || !password) {
            setAuthError('Enter your username and password.');
            return;
        }
        setSubmitting(true);
        try {
            await signInWithUsername(username, password);
        } catch (error) {
            setAuthError(error instanceof Error ? error.message : 'Unable to log in. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const [fontLoaded] = useFonts({
        Koulen: require('../assets/Koulen-Regular.ttf'),
        InterBold: require('../assets/Inter_18pt-Bold.ttf'),
        InterExtraBold: require('../assets/Inter_18pt-ExtraBold.ttf'),
    });

    if (!fontLoaded) {
        return (
            <View style={styles.container}>
                <Text>Loading...</Text>
            </View>
        );
    }

    const handleOutsidePress = () => {
        Keyboard.dismiss();
    };

    return (
        <TouchableWithoutFeedback onPress={handleOutsidePress}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1, backgroundColor: 'transparent' }}
            >
                <ScrollView contentContainerStyle={styles.container3} keyboardShouldPersistTaps="handled">
                    <View style={styles.container}>
                        <Image source={require('../assets/logo.png')} style={styles.logo} />
                        <Text style={styles.title}>Login</Text>
                        <Text style={styles.subtitle}>Welcome to the FLL Scouting App!</Text>

                        <Text style={styles.Smallsubtitle}>Username</Text>
                        <TextInput
                            style={styles.dropdownButton}
                            placeholder="Enter Username"
                            placeholderTextColor="#BDBDBD"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoComplete="username"
                            maxLength={32}
                            editable={!submitting}
                        />

                        <Text style={styles.Smallsubtitle}>Password</Text>
                        <TextInput
                            style={styles.dropdownButton}
                            placeholder="Enter Password"
                            placeholderTextColor="#BDBDBD"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoCapitalize="none"
                            autoComplete="current-password"
                            editable={!submitting}
                            returnKeyType="go"
                            onSubmitEditing={handleLogin}
                        />

                        {(authError || sessionError) && <Text accessibilityRole="alert" style={styles.errorText}>{authError || sessionError}</Text>}
                        <View style={styles.container2} />

                        <Pressable
                            style={[
                                styles.buttonLogin,
                                (!username.trim() || !password || submitting) && styles.buttonLoginDisabled,
                            ]}
                            accessibilityRole="button"
                            onPress={handleLogin}
                            disabled={!username.trim() || !password || submitting}
                        >
                            <Text style={styles.buttonText}>{submitting ? 'Logging In...' : 'Log In'}</Text>
                        </Pressable>

                        <Pressable accessibilityRole="button" style={styles.buttonLogin} onPress={onCreateAccount} disabled={submitting}>
                            <Text style={styles.buttonText}>Create an Account</Text>
                        </Pressable>
                        <Pressable accessibilityRole="button" style={[styles.buttonLogin, styles.temporaryButton]} onPress={onTestSubmission} disabled={submitting}>
                            <Text style={styles.buttonText}>Test Supabase Submission</Text>
                        </Pressable>

                        {/* TEMPORARY: remove this button and the guestLeaderboard state after testing. */}
                        <Pressable accessibilityRole="button" style={[styles.buttonLogin, styles.temporaryButton]} onPress={onViewLeaderboards} disabled={submitting}>
                            <Text style={styles.buttonText}>Leaderboards (Temporary — No Login)</Text>
                        </Pressable>
                        <Pressable accessibilityRole="button" style={[styles.buttonLogin, styles.temporaryButton]} onPress={onViewMap} disabled={submitting}>
                            <Text style={styles.buttonText}>Map (Temporary — No Login)</Text>
                        </Pressable>
                        <Pressable accessibilityRole="button" style={[styles.buttonLogin, styles.temporaryButton]} onPress={onViewPregame} disabled={submitting}>
                            <Text style={styles.buttonText}>Pregame (Temporary — No Login)</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
    );
};

const App: React.FC = () => {
    const [screen, setScreen] = useState<'login' | 'signup' | 'submission'>('login');
    const [guestLeaderboard, setGuestLeaderboard] = useState(false);
    const [guestMap, setGuestMap] = useState(false);
    const [guestPregame, setGuestPregame] = useState(false);
    const { session, loading, error } = useAuth();
    const [mission, setMission] = useState<string | null>(null);

    if (screen === 'submission') {
        return <TestSubmission
            key={session?.user.id ?? 'guest'}
            userId={session?.user.id ?? null}
            onBack={() => setScreen('login')}
            onLogin={() => { setGuestLeaderboard(false); setScreen('login'); }}
        />;
    }


    if (mission) {
        // return <Mission missionId={mission} onBack={() => setMission(null)} />;
    }

    if (guestMap) {
        return <MapScreen onBack={() => setGuestMap(false)} onSelectMission={setMission} />;
    }

    if (guestPregame) {
        return <Pregame onBack={() => setGuestPregame(false)} />;
    }

    if (guestLeaderboard || session) {
        return <Leaderboard
            key={session?.user.id ?? 'guest'}
            isGuest={!session}
            onTestSubmission={() => setScreen('submission')}
            onBackToLogin={() => { setGuestLeaderboard(false); setScreen('login'); }}
        />;
    }

    if (loading) {
        return <View style={styles.container}>
            <Text>Restoring session...</Text>
            <Pressable accessibilityRole="button" style={[styles.buttonLogin, styles.temporaryButton]} onPress={() => setGuestLeaderboard(true)}>
                <Text style={styles.buttonText}>Leaderboards (Temporary — No Login)</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={[styles.buttonLogin, styles.temporaryButton]} onPress={() => setGuestMap(true)}>
                <Text style={styles.buttonText}>Map (Temporary — No Login)</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={[styles.buttonLogin, styles.temporaryButton]} onPress={() => setGuestPregame(true)}>
                <Text style={styles.buttonText}>Pregame (Temporary — No Login)</Text>
            </Pressable>
        </View>;
    }

    if (screen === 'signup') {
        return <Signup onBackToLogin={() => setScreen('login')} />;
    }

    return <Login
        onCreateAccount={() => setScreen('signup')}
        onViewLeaderboards={() => setGuestLeaderboard(true)}
        onViewMap={() => setGuestMap(true)}
        onTestSubmission={() => setScreen('submission')}
        onViewPregame={() => setGuestPregame(true)}
        sessionError={error}
    />;
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 25,
    },
    container2: {
        justifyContent: 'center',
        padding: 5,
    },
    container3: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    title: {
        fontFamily: 'Koulen',
        fontSize: 45,
        alignSelf: 'flex-start',
        marginBottom: -10,
    },
    subtitle: {
        fontFamily: 'BPoppins',
        fontSize: 15,
        color: 'rgba(127, 127, 127, 255)',
        marginBottom: 10,
    },
    logo: {
        width: 100,
        height: 100,
        marginBottom: -15,
    },
    buttonLogin: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: '10%',
        borderRadius: 10,
        backgroundColor: '#0071BC',
        borderWidth: 10,
        borderColor: '#0071BC',
        marginTop: 10,
    },
    buttonText: {
        fontSize: 16,
        color: 'white',
        fontFamily: 'BPoppins',
        fontWeight: 'bold',
        marginRight: 5,
    },
    dropdownButton: {
        height: 45,
        width: '100%',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#BDBDBD',
        borderRadius: 10,
        paddingHorizontal: 10,
        backgroundColor: '#fff',
    },
    dropdownContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dropdownArrow: {
        fontSize: 18,
        color: '#BDBDBD',
    },
    dropdownButtonText: {
        fontSize: 14,
        color: '#000',
    },
    dropdownContainer: {
        position: 'absolute',
        top: '100%',
        left: 0,
        right: 0,
        zIndex: 100,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        backgroundColor: '#fff',
        maxHeight: 200,
    },
    Smallsubtitle: {
        fontFamily: 'InterBold',
        fontSize: 16,
        textAlign: 'left',
        color: '#0071BC',
        marginTop: 10,
    },
    option: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    optionText: {
        fontSize: 14,
        color: '#000',
    },
    noResultsText: {
        textAlign: 'center',
        padding: 15,
        fontSize: 16,
        color: '#000',
    },
    dropdownButtonDisabled: {
        backgroundColor: '#f0f0f0',
        borderColor: '#ccc',
    },
    buttonLoginDisabled: {
        backgroundColor: '#00BCF0',
        borderWidth: 10,
        borderColor: '#00BCF0',
    },
    temporaryButton: {
        backgroundColor: '#606770',
        borderColor: '#606770',
    },
    loadingText: {
        textAlign: 'center',
        padding: 15,
        fontSize: 16,
        color: '#BDBDBD',
    },
    errorText: {
        textAlign: 'center',
        padding: 15,
        fontSize: 16,
        color: '#ff0000',
    },
    mismatchText: {
        color: '#ff0000',
        fontSize: 12,
        marginVertical: '2%',
        fontFamily: 'InterBold',
    },
});

export default App;
