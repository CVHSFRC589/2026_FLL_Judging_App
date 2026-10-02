import { TextInput, Pressable, Image, Text, View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import React, { useState } from 'react';
import { useFonts } from 'expo-font';
import { getSupabaseClient } from '../lib/supabase';

interface SignupProps {
    onBackToLogin?: () => void;
}

const Signup: React.FC<SignupProps> = ({ onBackToLogin }) => {
    const [name, setName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');
    const [submitting, setSubmitting] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const handleSignup = async () => {
        if (submitting || successMessage) return;
        setAuthError(null);
        if (!name.trim() || !username.trim() || !email.trim() || !password || !confirmPassword) {
            setAuthError('Fill in all fields to create an account.');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setAuthError('Enter a valid email address.');
            return;
        }
        if (password.length < 6) {
            setAuthError('Use a password with at least 6 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setAuthError('Passwords do not match.');
            return;
        }
        setSubmitting(true);
        try {
            const { data, error } = await getSupabaseClient().auth.signUp({
                email: email.trim(),
                password,
                options: { data: { name: name.trim(), username: username.trim() } },
            });
            if (error) throw error;
            if (!data.session) {
                setSuccessMessage('Check your email to confirm your account, then return to Login and sign in with your email and password.');
                setPassword('');
                setConfirmPassword('');
            }
        } catch (error) {
            setAuthError(error instanceof Error ? error.message : 'Unable to create an account. Please try again.');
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
                        <Text style={styles.title}>Sign Up</Text>
                        <Text style={styles.subtitle}>Welcome to the 589 Scouting App</Text>

                        <Text style={styles.Smallsubtitle}>Name</Text>
                        <TextInput
                            style={styles.dropdownButton}
                            placeholder="Enter Name"
                            placeholderTextColor="#BDBDBD"
                            value={name}
                            onChangeText={setName}
                            editable={!submitting && !successMessage}
                        />

                        <Text style={styles.Smallsubtitle}>Email</Text>
                        <TextInput
                            style={styles.dropdownButton}
                            placeholder="Enter Email"
                            placeholderTextColor="#BDBDBD"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            autoCorrect={false}
                            keyboardType="email-address"
                            autoComplete="email"
                            editable={!submitting && !successMessage}
                        />

                        <Text style={styles.Smallsubtitle}>Username</Text>
                        <TextInput
                            style={styles.dropdownButton}
                            placeholder="Choose a Username"
                            placeholderTextColor="#BDBDBD"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                            editable={!submitting && !successMessage}
                        />

                        <Text style={styles.Smallsubtitle}>Password</Text>
                        <TextInput
                            style={styles.dropdownButton}
                            placeholder="Create Password"
                            placeholderTextColor="#BDBDBD"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoCapitalize="none"
                            autoComplete="new-password"
                            editable={!submitting && !successMessage}
                        />

                        <Text style={styles.Smallsubtitle}>Confirm Password</Text>
                        <TextInput
                            style={styles.dropdownButton}
                            placeholder="Re-enter Password"
                            placeholderTextColor="#BDBDBD"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            autoCapitalize="none"
                            autoComplete="new-password"
                            editable={!submitting && !successMessage}
                            returnKeyType="go"
                            onSubmitEditing={handleSignup}
                        />

                        {authError && <Text accessibilityRole="alert" style={styles.errorText}>{authError}</Text>}
                        {successMessage && <Text accessibilityRole="alert" style={styles.successText}>{successMessage}</Text>}

                        <Pressable accessibilityRole="button" style={[styles.buttonLogin, (submitting || !!successMessage) && styles.buttonDisabled]} onPress={handleSignup} disabled={submitting || !!successMessage}>
                            <Text style={styles.buttonText}>{submitting ? 'Creating Account...' : 'Sign Up'}</Text>
                        </Pressable>

                        {onBackToLogin && (
                            <Pressable accessibilityRole="button" style={[styles.buttonLogin, styles.secondaryButton]} onPress={onBackToLogin} disabled={submitting}>
                                <Text style={styles.buttonText}>Back to Login</Text>
                            </Pressable>
                        )}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 25,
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
        backgroundColor: '#00BCF0',
        borderWidth: 10,
        borderColor: '#00BCF0',
        marginTop: 10,
    },
    secondaryButton: {
        backgroundColor: '#0071BC',
        borderColor: '#0071BC',
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    errorText: {
        color: '#C62828',
        marginTop: 12,
    },
    successText: {
        color: '#207A39',
        marginTop: 12,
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
        paddingHorizontal: 5,
        backgroundColor: '#fff',
    },
    Smallsubtitle: {
        fontFamily: 'InterBold',
        fontSize: 16,
        textAlign: 'left',
        color: '#0071BC',
        marginTop: 10,
    },
});

export default Signup;
