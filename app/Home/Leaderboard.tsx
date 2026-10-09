import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { getLeaderboard, type LeaderboardEntry } from '../../lib/leaderboard';
import { getSupabaseClient } from '../../lib/supabase';

interface LeaderboardProps {
    isGuest: boolean;
    onBackToLogin: () => void;
    onTestSubmission: () => void;
}

export default function Leaderboard({ isGuest, onBackToLogin, onTestSubmission }: LeaderboardProps) {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [signOutError, setSignOutError] = useState<string | null>(null);
    const [signingOut, setSigningOut] = useState(false);
    const [reload, setReload] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);
        getLeaderboard(controller.signal).then((entries) => {
            if (!controller.signal.aborted) setEntries(entries);
        }).catch((error: unknown) => {
            if (controller.signal.aborted) return;
            setEntries([]);
            setError(error && typeof error === 'object' && 'message' in error && typeof error.message === 'string'
                ? error.message : 'Unable to load scores. Please try again.');
        }).finally(() => {
            if (!controller.signal.aborted) setLoading(false);
        });
        return () => controller.abort();
    }, [reload]);

    const handleSignOut = async () => {
        if (signingOut) return;
        setSigningOut(true);
        setSignOutError(null);
        try {
            const { error } = await getSupabaseClient().auth.signOut({ scope: 'local' });
            if (error) throw error;
            onBackToLogin();
        } catch (error) {
            setSignOutError(error instanceof Error ? error.message : 'Unable to log out. Please try again.');
        } finally {
            setSigningOut(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Leaderboards</Text>
                <Pressable accessibilityRole="button" style={styles.button} onPress={isGuest ? onBackToLogin : handleSignOut} disabled={signingOut}>
                    <Text style={styles.buttonText}>{isGuest ? 'Back to Login' : signingOut ? 'Logging Out...' : 'Log Out'}</Text>
                </Pressable>
            </View>
            {isGuest && <Text style={styles.notice}>Temporary access without login</Text>}
            <Text style={styles.subtitle}>Teams ranked by their highest recorded robot game score.</Text>
            <Pressable accessibilityRole="button" style={[styles.button, { marginBottom: 12 }]} onPress={onTestSubmission} disabled={signingOut}>
                <Text style={styles.buttonText}>Test Supabase Submission</Text>
            </Pressable>
            {signOutError && <Text accessibilityRole="alert" style={styles.error}>{signOutError}</Text>}
            <View style={styles.row}>
                <Text style={styles.rank}>Rank</Text>
                <Text style={styles.team}>Team</Text>
                <Text style={styles.score}>Best Score</Text>
            </View>
            <FlatList
                data={entries}
                keyExtractor={(entry) => String(entry.teamNumber)}
                refreshing={loading}
                onRefresh={() => setReload((value) => value + 1)}
                renderItem={({ item, index }) => {
                    const rank = entries.findIndex((entry) => entry.bestScore === item.bestScore) + 1;
                    return <View style={[styles.row, index % 2 === 0 && styles.alternateRow]}>
                        <Text style={styles.rank}>{rank}</Text>
                        <Text style={styles.team}>{item.teamNumber}</Text>
                        <Text style={styles.score}>{item.bestScore}</Text>
                    </View>;
                }}
                ListEmptyComponent={loading
                    ? <ActivityIndicator style={styles.empty} accessibilityLabel="Loading leaderboard" color="#0071BC" />
                    : <View style={styles.empty}>
                        <Text accessibilityRole={error ? 'alert' : undefined} style={error ? styles.error : styles.subtitle}>
                            {error || (isGuest ? 'No scores are available for guests. Scores may require login until public leaderboard access is enabled in Supabase.' : 'No match scores have been posted yet.')}
                        </Text>
                    </View>}
            />
            <Pressable accessibilityRole="button" style={styles.button} onPress={() => setReload((value) => value + 1)} disabled={loading}>
                <Text style={styles.buttonText}>{loading ? 'Loading...' : 'Refresh Scores'}</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 16 : 60, paddingBottom: 36 },
    header: { gap: 12, marginBottom: 12 },
    title: { fontSize: 32, fontWeight: 'bold', color: '#0071BC' },
    subtitle: { fontSize: 15, color: '#606770', marginBottom: 16 },
    notice: { fontSize: 14, color: '#606770', marginBottom: 8 },
    button: { backgroundColor: '#0071BC', borderRadius: 10, padding: 12, alignItems: 'center' },
    buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    row: { flexDirection: 'row', paddingVertical: 16, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: '#E6EAF0' },
    alternateRow: { backgroundColor: '#F0F8FD' },
    rank: { width: 55, fontSize: 16 },
    team: { flex: 1, fontSize: 16 },
    score: { width: 95, textAlign: 'right', fontSize: 16, fontWeight: 'bold' },
    empty: { paddingVertical: 32 },
    error: { color: '#C62828', fontSize: 15, marginBottom: 16 },
});
