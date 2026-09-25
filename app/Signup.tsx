import { TextInput, Pressable, Image, Text, View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import React, { useState } from 'react';
import { useFonts } from 'expo-font';

interface SignupProps {
    onBackToLogin?: () => void;
}

const Signup: React.FC<SignupProps> = ({ onBackToLogin }) => {
    const [name, setName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');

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
                <ScrollView contentContainerStyle={styles.container3}>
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
                        />

                        <Text style={styles.Smallsubtitle}>Email</Text>
                        <TextInput
                            style={styles.dropdownButton}
                            placeholder="Enter Email"
                            placeholderTextColor="#BDBDBD"
                            value={email}
                            onChangeText={setEmail}
                        />

                        <Text style={styles.Smallsubtitle}>Username</Text>
                        <TextInput
                            style={styles.dropdownButton}
                            placeholder="Choose a Username"
                            placeholderTextColor="#BDBDBD"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                        />

                        <Text style={styles.Smallsubtitle}>Password</Text>
                        <TextInput
                            style={styles.dropdownButton}
                            placeholder="Create Password"
                            placeholderTextColor="#BDBDBD"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />

                        <Text style={styles.Smallsubtitle}>Confirm Password</Text>
                        <TextInput
                            style={styles.dropdownButton}
                            marginBottom={10}
                            placeholder="Re-enter Password"
                            placeholderTextColor="#BDBDBD"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                        />

                        <Pressable style={styles.buttonLogin}>
                            <Text style={styles.buttonText}>Sign Up</Text>
                        </Pressable>

                        {onBackToLogin && (
                            <Pressable style={[styles.buttonLogin, styles.secondaryButton]} onPress={onBackToLogin}>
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