import React, { useState } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableWithoutFeedback, View } from 'react-native';
import { useFonts } from 'expo-font';
import Home from './Home/Home';
import Leaderboard, { type LeaderboardTeam } from './Home/Leaderboard';
import MapScreen from './Home/Match/Map';
import Mission from './Home/Match/Mission';
import { useAuth } from '../lib/useAuth';
import { signInWithUsername } from '../lib/usernameAuth';


interface LoginProps {
    onCreateAccount: () => void;
    onViewLeaderboards: () => void;
    onViewMap: () => void;
    onTestSubmission: () => void;
    sessionError: string | null;
}

const Login: React.FC<LoginProps> = ({ onCreateAccount, onViewLeaderboards, onViewMap, onTestSubmission, sessionError }) => {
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
        return <View style={styles.container}><Text>Loading...</Text></View>;
    }

    if (showSignup) {
        return <Signup onBackToLogin={() => setShowSignup(false)} />;
    }

    if (showLeaderboard) {
        return (
            <Leaderboard
                onBack={() => {
                    setShowLeaderboard(false);
                    setHome(true);
                }}
                teams={teams}
                onAddTeam={(team) => {
                    setTeams((currentTeams) => {
                        const existingTeam = currentTeams.findIndex(
                            (currentTeam) => currentTeam.teamNumber === team.teamNumber,
                        );
                        if (existingTeam === -1) return [...currentTeams, team];

                        return currentTeams.map((currentTeam, index) =>
                            index === existingTeam ? team : currentTeam,
                        );
                    });
                }}
            />
        );
    }

    if (showMap) {
        return (
            <MapScreen
                onBack={() => setShowMap(false)}
                onSelectMission={(missionId) => {
                    setSelectedMission(missionId);
                    setShowMap(false);
                    setPlaceholderScreen('match');
                }}
            />
        );
    }

    if (placeholderScreen) {
        const title = placeholderScreen === 'innovation' ? 'Innovation Judging' : 'Match Scoring';

        return (
            <View style={styles.placeholderContainer}>
                <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                        setPlaceholderScreen(null);
                        if (placeholderScreen === 'match') setShowMap(true);
                    }}
                >
                    <Text style={styles.placeholderBack}>{"< Back"}</Text>
                </Pressable>
                <Text style={styles.placeholderTitle}>{title}</Text>
                <Text>
                    {placeholderScreen === 'match' && selectedMission
                        ? `Mission ${selectedMission} selected. Scoring is not available yet.`
                        : 'This screen is not available yet.'}
                </Text>
            </View>
        );
    }

    if (home) {
        return (
            <Home
                onBack={() => setHome(false)}
                onOpenLeaderboard={() => setShowLeaderboard(true)}
                onOpenInnovation={() => setPlaceholderScreen('innovation')}
                onOpenMatch={() => setShowMap(true)}
                teams={teams}
            />
        );
    }

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboard}>
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <View style={styles.container}>
                        <Image source={require('../assets/logo.png')} style={styles.logo} />
                        <Text style={styles.title}>Login</Text>
                        <Text style={styles.subtitle}>Welcome to the FLL Scouting App!</Text>
                        <Text style={styles.label}>Email</Text>
                        <TextInput style={styles.input} placeholder="Enter Email" placeholderTextColor="#BDBDBD" autoCapitalize="none" autoCorrect={false} />
                        <Text style={styles.label}>Password</Text>
                        <TextInput style={styles.input} placeholder="Enter Password" placeholderTextColor="#BDBDBD" secureTextEntry autoCapitalize="none" />
                        <Pressable accessibilityRole="button" style={[styles.button, styles.primaryButton]} onPress={() => setHome(true)}>
                            <Text style={styles.buttonText}>Login</Text>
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
        return <Mission missionId={mission} onBack={() => setMission(null)} />;
    }

    if (guestMap) {
        return <MapScreen onBack={() => setGuestMap(false)} onSelectMission={setMission} />;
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
        sessionError={error}
    />;
};

const styles = StyleSheet.create({
    keyboard: { flex: 1, backgroundColor: 'transparent' },
    container: { flex: 1, justifyContent: 'center', padding: 25 },
    content: { flexGrow: 1, justifyContent: 'center' },
    placeholderContainer: { flex: 1, justifyContent: 'center', padding: 25, backgroundColor: '#F5F9FA' },
    placeholderBack: { color: '#0071BC', fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
    placeholderTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
    logo: { width: 100, height: 100, marginBottom: -15 },
    title: { fontFamily: 'Koulen', fontSize: 45, alignSelf: 'flex-start', marginBottom: -10 },
    subtitle: { fontFamily: 'InterBold', fontSize: 15, color: 'rgba(127, 127, 127, 255)', marginBottom: 10 },
    label: { fontFamily: 'InterBold', fontSize: 16, textAlign: 'left', color: '#0071BC', marginTop: 10 },
    input: { height: 45, width: '100%', borderWidth: 2, borderColor: '#BDBDBD', borderRadius: 10, paddingHorizontal: 10, backgroundColor: '#fff' },
    button: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: '10%', borderRadius: 10, borderWidth: 10, marginTop: 10 },
    primaryButton: { backgroundColor: '#0075bc', borderColor: '#0075bc' },
    buttonText: { fontSize: 16, color: 'white', fontFamily: 'InterBold', fontWeight: 'bold', marginRight: 5 },
});

export default App;
