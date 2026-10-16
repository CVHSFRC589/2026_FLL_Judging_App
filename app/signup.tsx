import React, { useState } from 'react';
import {
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableWithoutFeedback,
    View,
} from 'react-native';

interface SignupProps {
    onBackToLogin: () => void;
}

export default function Signup({ onBackToLogin }: SignupProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');

    const handleSignup = () => {
        if (!name.trim() || !email.trim() || !password || !confirmPassword) {
            setMessage('Fill in all fields to create an account.');
            return;
        }
        if (password !== confirmPassword) {
            setMessage('Passwords do not match.');
            return;
        }

        setMessage('Account creation is not connected yet.');
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboard}
            >
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <View style={styles.container}>
                        <Image source={require('../assets/logo.png')} style={styles.logo} />
                        <Text style={styles.title}>Sign Up</Text>
                        <Text style={styles.subtitle}>Welcome to the FLL Scouting App!</Text>

                        <Text style={styles.label}>Enter Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter Name"
                            placeholderTextColor="#BDBDBD"
                            value={name}
                            onChangeText={setName}
                            autoCapitalize="words"
                            autoCorrect={false}
                        />

                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter Email"
                            placeholderTextColor="#BDBDBD"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />

                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Create Password"
                            placeholderTextColor="#BDBDBD"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoCapitalize="none"
                        />

                        <Text style={styles.label}>Confirm Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Confirm Password"
                            placeholderTextColor="#BDBDBD"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            autoCapitalize="none"
                            returnKeyType="go"
                            onSubmitEditing={handleSignup}
                        />

                        {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
                        <Pressable accessibilityRole="button" style={styles.button} onPress={handleSignup}>
                            <Text style={styles.buttonText}>Sign Up</Text>
                        </Pressable>
                        <Pressable
                            accessibilityRole="button"
                            style={styles.backButton}
                            onPress={onBackToLogin}
                        >
                            <Text style={styles.backButtonText}>Back to Login</Text>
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
    logo: { width: 100, height: 100, marginBottom: -15 },
    title: { fontFamily: 'Koulen', fontSize: 45, alignSelf: 'flex-start', marginBottom: -10 },
    subtitle: { fontFamily: 'InterBold', fontSize: 15, color: 'rgba(127, 127, 127, 255)', marginBottom: 10 },
    label: { fontFamily: 'InterBold', fontSize: 16, textAlign: 'left', color: '#0071BC', marginTop: 10 },
    input: { height: 45, width: '100%', borderWidth: 2, borderColor: '#BDBDBD', borderRadius: 10, paddingHorizontal: 10, backgroundColor: '#fff' },
    button: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: '10%', borderRadius: 10, borderWidth: 10, marginTop: 10, backgroundColor: '#0075bc', borderColor: '#0075bc' },
    buttonText: { fontSize: 16, color: 'white', fontFamily: 'InterBold', fontWeight: 'bold', marginRight: 5 },
    backButton: { alignItems: 'center', padding: 10, marginTop: 4 },
    backButtonText: { color: '#0071BC', fontFamily: 'InterBold', fontSize: 14 },
    message: { color: '#B3261E', marginTop: 10, fontFamily: 'InterBold' },
});
