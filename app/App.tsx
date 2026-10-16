import React, { useState } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableWithoutFeedback, View } from 'react-native';
import { useFonts } from 'expo-font';
import Home from './Home/Home';
import Leaderboard, { type LeaderboardTeam } from './Home/Leaderboard';
import MapScreen from './Home/Match/Map';
import Mission from './Home/Match/Mission';
import Signup from './signup';
import { EMPTY_REPORT, MatchReport } from '../lib/matchReport';

export default function App() {
    const [home, setHome] = useState(false);
    const [showSignup, setShowSignup] = useState(false);
    const [showLeaderboard, setShowLeaderboard] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [teams, setTeams] = useState<LeaderboardTeam[]>([]);
    const [selectedMission, setSelectedMission] = useState<string | null>(null);
    const [report, setReport] = useState<MatchReport>(EMPTY_REPORT);
    const [showInnovation, setShowInnovation] = useState(false);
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

    if (selectedMission) {
        return (
            <Mission
                missionId={selectedMission}
                report={report}
                onChange={setReport}
                onBack={() => setSelectedMission(null)}
            />
        );
    }

    if (showMap) {
        return (
            <MapScreen
                onBack={() => setShowMap(false)}
                onSelectMission={setSelectedMission}
            />
        );
    }

    if (showInnovation) {
        return (
            <View style={styles.placeholderContainer}>
                <Pressable accessibilityRole="button" onPress={() => setShowInnovation(false)}>
                    <Text style={styles.placeholderBack}>{"< Back"}</Text>
                </Pressable>
                <Text style={styles.placeholderTitle}>Innovation Judging</Text>
                <Text>This screen is not available yet.</Text>
            </View>
        );
    }

    if (home) {
        return (
            <Home
                onBack={() => setHome(false)}
                onOpenLeaderboard={() => setShowLeaderboard(true)}
                onOpenInnovation={() => setShowInnovation(true)}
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
                        <Pressable accessibilityRole="button" style={[styles.button, styles.primaryButton]} onPress={() => setShowSignup(true)}>
                            <Text style={styles.buttonText}>Sign Up</Text>
                        </Pressable>
                        <Pressable accessibilityRole="button" style={[styles.buttonLogin, styles.temporaryButton]} onPress={onViewPregame} disabled={submitting}>
                            <Text style={styles.buttonText}>Pregame (Temporary — No Login)</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
    );
}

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