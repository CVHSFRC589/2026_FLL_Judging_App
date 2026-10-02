import { TextInput, Pressable, Image, Text, View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import React, { useState } from 'react';
import { useFonts } from 'expo-font';
import { signUpWithUsername } from '../lib/usernameAuth';

interface SignupProps {
    onBackToLogin?: () => void;
}

const Signup: React.FC<SignupProps> = ({ onBackToLogin }) => {
    const [name, setName] = useState<string>('');
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');
    const [submitting, setSubmitting] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);

    const handleSignup = async () => {
        if (submitting) return;
        setAuthError(null);
        if (!name.trim() || !username.trim() || !password || !confirmPassword) {
            setAuthError('Fill in all fields to create an account.');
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
            await signUpWithUsername(name, username, password);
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
                            editable={!submitting}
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
                            autoComplete="username-new"
                            maxLength={32}
                            editable={!submitting}
                        />
                        <Text style={styles.usernameHint}>3–32 letters, numbers, underscores, or hyphens. Usernames are not case-sensitive.</Text>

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
                            editable={!submitting}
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
                            editable={!submitting}
                            returnKeyType="go"
                            onSubmitEditing={handleSignup}
                        />

                        {authError && <Text accessibilityRole="alert" style={styles.errorText}>{authError}</Text>}

                        <Pressable accessibilityRole="button" style={[styles.buttonLogin, submitting && styles.buttonDisabled]} onPress={handleSignup} disabled={submitting}>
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
    usernameHint: {
        color: '#606770',
        fontSize: 12,
        marginTop: 6,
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
