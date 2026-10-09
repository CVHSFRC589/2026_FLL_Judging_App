import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { MISSION_POINTS } from '../../lib/missionConfig';
import { checkSubmissionConnection, getSubmissionProfile, submissionErrorMessage, submitTestMatchReport, verifyTestMatchReport, type SubmissionTestResult } from '../../lib/submissionTest';

interface TestSubmissionProps {
    userId: string | null;
    onBack: () => void;
    onLogin: () => void;
}

function Choice({ label, values, selected, onChange, disabled }: { label: string; values: number[]; selected: number; onChange: (value: number) => void; disabled: boolean }) {
    return <View style={styles.field}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.choices}>
            {values.map((value) => <Pressable key={value} accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} accessibilityState={{ selected: value === selected, disabled }}
                style={[styles.choice, value === selected && styles.selectedChoice]} disabled={disabled} onPress={() => onChange(value)}>
                <Text style={value === selected ? styles.selectedText : styles.choiceText}>{value}</Text>
            </Pressable>)}
        </View>
    </View>;
}

export default function TestSubmission({ userId, onBack, onLogin }: TestSubmissionProps) {
    const [teamNumber, setTeamNumber] = useState('');
    const [round, setRound] = useState('1');
    const [mission01, setMission01] = useState<0 | 1 | 2>(0);
    const [seeds, setSeeds] = useState(0);
    const [precisionTokens, setPrecisionTokens] = useState(6);
    const [profile, setProfile] = useState<{ username: string; role: 'viewer' | 'scorer' } | null>(null);
    const [profileLoading, setProfileLoading] = useState(!!userId);
    const [profileError, setProfileError] = useState<string | null>(null);
    const [connection, setConnection] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<SubmissionTestResult | null>(null);
    const [busy, setBusy] = useState<'connection' | 'submit' | 'verify' | null>(null);
    const pending = useRef(false);
    const mounted = useRef(true);

    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        setProfile(null);
        setProfileError(null);
        setResult(null);
        setError(null);
        setConnection(null);
        setProfileLoading(!!userId);
        if (userId) {
            getSubmissionProfile(userId, controller.signal).then((profile) => {
                if (controller.signal.aborted) return;
                setProfile(profile);
                if (!profile) setProfileError('No profile is visible for this account. Submission may fail until a profile exists.');
            }).catch((error: unknown) => {
                if (!controller.signal.aborted) setProfileError(submissionErrorMessage(error));
            }).finally(() => {
                if (!controller.signal.aborted) setProfileLoading(false);
            });
        }
        return () => controller.abort();
    }, [userId]);

    const run = async (operation: 'connection' | 'submit' | 'verify') => {
        if (pending.current || (operation === 'submit' && (!userId || result))) return;
        pending.current = true;
        setBusy(operation);
        setError(null);
        try {
            if (operation === 'connection') {
                const visibleRows = await checkSubmissionConnection();
                if (mounted.current) setConnection(`Supabase responded. ${visibleRows ? 'Match reports are readable.' : 'No match reports are visible to this account.'} This check does not verify write access.`);
            } else if (operation === 'submit') {
                const saved = await submitTestMatchReport({ teamNumber, round, mission01, seeds, precisionTokens });
                if (mounted.current) setResult(saved);
            } else if (result) {
                const verified = await verifyTestMatchReport(result.savedReport);
                if (mounted.current) setResult(verified);
            }
        } catch (error) {
            if (mounted.current) setError(submissionErrorMessage(error));
        } finally {
            pending.current = false;
            if (mounted.current) setBusy(null);
        }
    };

    const estimatedScore = MISSION_POINTS.mission_01[mission01] + seeds * MISSION_POINTS.mission_02_per_seed +
        MISSION_POINTS.precision_tokens[precisionTokens as keyof typeof MISSION_POINTS.precision_tokens];
    const locked = !!busy || !!result;

    return <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>Test Supabase Submission</Text>
            <Text style={styles.subtitle}>Save a sample robot game report, then read it back to confirm it reached the database.</Text>
            <View style={styles.card}>
                <Text style={styles.label}>{userId ? 'Signed in' : 'Not logged in'}</Text>
                {profileLoading ? <ActivityIndicator color="#0071BC" /> : profile && <Text style={styles.body}>{profile.username} · Role: {profile.role}</Text>}
                {userId && <Text selectable style={styles.small}>Account ID: {userId}</Text>}
                {!userId && <Text style={styles.body}>You can check the connection here. Log in with a username and password to submit a report.</Text>}
                {profile?.role === 'viewer' && <Text style={styles.warning}>Your account is a viewer. If submission is denied, an administrator may need to assign the scorer role.</Text>}
                {profileError && <Text style={styles.warning}>{profileError}</Text>}
                <Pressable accessibilityRole="button" style={[styles.button, busy && styles.disabled]} onPress={() => run('connection')} disabled={!!busy}>
                    <Text style={styles.buttonText}>{busy === 'connection' ? 'Checking...' : 'Check Connection'}</Text>
                </Pressable>
                {connection && <Text accessibilityRole="alert" style={styles.body}>{connection}</Text>}
            </View>
            <Text style={styles.warning}>This creates a real row in match_reports and may appear on the leaderboard. Use a designated test team and round.</Text>
            <View style={styles.field}>
                <Text style={styles.label}>Team number</Text>
                <TextInput accessibilityLabel="Team number" style={styles.input} placeholder="Enter test team number" value={teamNumber} onChangeText={setTeamNumber} keyboardType="number-pad" editable={!locked} />
            </View>
            <View style={styles.field}>
                <Text style={styles.label}>Round</Text>
                <TextInput accessibilityLabel="Round" style={styles.input} value={round} onChangeText={setRound} keyboardType="number-pad" editable={!locked} />
            </View>
            <Choice label="Mission 01 level" values={[0, 1, 2]} selected={mission01} onChange={(value) => setMission01(value as 0 | 1 | 2)} disabled={locked} />
            <Choice label="Mission 02 seeds" values={[0, 1, 2, 3]} selected={seeds} onChange={setSeeds} disabled={locked} />
            <Choice label="Precision tokens remaining" values={[0, 1, 2, 3, 4, 5, 6]} selected={precisionTokens} onChange={setPrecisionTokens} disabled={locked} />
            <Text style={styles.body}>Estimated score: {estimatedScore}. The score returned by Supabase is the saved result.</Text>
            {error && <Text accessibilityRole="alert" selectable style={styles.error}>{error}</Text>}
            {userId ? <Pressable accessibilityRole="button" style={[styles.button, (locked || !teamNumber.trim() || !round.trim()) && styles.disabled]}
                disabled={locked || !teamNumber.trim() || !round.trim()} onPress={() => run('submit')}>
                <Text style={styles.buttonText}>{busy === 'submit' ? 'Submitting and verifying...' : result ? 'Report already saved' : 'Submit Test Report'}</Text>
            </Pressable> : <Pressable accessibilityRole="button" style={styles.button} onPress={onLogin} disabled={!!busy}>
                <Text style={styles.buttonText}>Go to Login / Sign Up</Text>
            </Pressable>}
            {result && <View style={styles.card}>
                <Text accessibilityRole="alert" style={result.verifiedReport ? styles.success : styles.warning}>
                    {result.verifiedReport ? 'Saved and read back from Supabase.' : 'Saved, but read-back verification is incomplete. Verify again instead of resubmitting.'}
                </Text>
                <Text selectable style={styles.body}>Report ID: {result.savedReport.id}{'\n'}Team: {result.savedReport.team_number}{'\n'}Round: {result.savedReport.round}{'\n'}Saved score: {result.savedReport.score}{'\n'}Created: {result.savedReport.created_at}</Text>
                {result.verificationError && <Text selectable style={styles.error}>{result.verificationError}</Text>}
                <Pressable accessibilityRole="button" style={[styles.button, busy && styles.disabled]} onPress={() => run('verify')} disabled={!!busy}>
                    <Text style={styles.buttonText}>{busy === 'verify' ? 'Verifying...' : 'Verify Saved Report Again'}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" style={[styles.button, styles.secondaryButton, busy && styles.disabled]} disabled={!!busy} onPress={() => { setResult(null); setError(null); }}>
                    <Text style={styles.buttonText}>Start Another Test</Text>
                </Pressable>
            </View>}
            <Pressable accessibilityRole="button" style={[styles.button, styles.secondaryButton, busy && styles.disabled]} onPress={onBack} disabled={!!busy}>
                <Text style={styles.buttonText}>Back</Text>
            </Pressable>
        </ScrollView>
    </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    content: { paddingHorizontal: 20, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 16 : 60, paddingBottom: 36 },
    title: { fontSize: 28, fontWeight: 'bold', color: '#0071BC', marginBottom: 8 },
    subtitle: { color: '#606770', fontSize: 15, marginBottom: 16 },
    body: { fontSize: 15, color: '#273444', marginVertical: 8, lineHeight: 22 },
    small: { fontSize: 12, color: '#606770', marginTop: 6 },
    card: { backgroundColor: '#F0F8FD', borderRadius: 12, padding: 16, marginVertical: 12 },
    field: { marginTop: 16 },
    label: { fontSize: 16, fontWeight: 'bold', color: '#0071BC', marginBottom: 6 },
    input: { borderWidth: 1, borderColor: '#BDBDBD', borderRadius: 10, padding: 12, fontSize: 16, color: '#273444' },
    choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    choice: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: '#0071BC' },
    selectedChoice: { backgroundColor: '#0071BC' },
    choiceText: { color: '#0071BC', fontSize: 16 },
    selectedText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    button: { backgroundColor: '#0071BC', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 12 },
    secondaryButton: { backgroundColor: '#606770' },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold', textAlign: 'center' },
    disabled: { opacity: 0.5 },
    error: { color: '#C62828', marginVertical: 12, lineHeight: 21 },
    warning: { color: '#8A5700', marginVertical: 8, lineHeight: 21 },
    success: { color: '#207A39', fontSize: 17, fontWeight: 'bold', marginBottom: 8 },
});
