import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface MissionProps {
    missionId: string;
    onBack: () => void;
}

export default function Mission({ missionId, onBack }: MissionProps) {
    return (
        <View style={styles.container}>
            <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
                <Text style={styles.backText}>{'< Back to map'}</Text>
            </Pressable>
            <Text style={styles.title}>Mission {missionId}</Text>
            <Text style={styles.message}>Mission scoring is not available yet.</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
        backgroundColor: '#fff',
    },
    backButton: {
        marginBottom: 20,
    },
    backText: {
        color: '#0071BC',
        fontSize: 18,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    message: {
        color: '#606770',
        fontSize: 16,
    },
});