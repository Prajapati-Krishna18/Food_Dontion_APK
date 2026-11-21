
import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { loginUser } from '../../services/auth.service';
import { useAuth } from '../../contexts/AuthContent';

export default function LoginForm() {
    const { updateAuth } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async () => {
        setError('');

        if (!email.trim() || !password) {
            setError('Please enter your email and password.');
            return;
        }

        try {
            setLoading(true);

            // Send login request to backend
            const response = await loginUser({
                email: email.trim(),
                password,
            });

            // Extract token and user information
            const { token, user } = response.data;

            // Save authentication data securely
            await updateAuth(token, user);

            // Navigate according to user role
            if (user.role === 'DONOR') {
                router.replace('/donor/dashboard');
            } else if (user.role === 'RECIPIENT') {
                router.replace('/recipient/dashboard');
            } else {
                setError('Invalid user role.');
            }

        } catch (error) {
            setError(
                error.message || 'Unable to login. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="mt-8 gap-5 px-6">

            {/* Email Input */}
            <View>
                <Text className="mb-2 font-semibold text-gray-700">
                    Email Address
                </Text>

                <View className="flex-row items-center rounded-xl border border-gray-200 bg-gray-50 px-4">
                    <Ionicons name="mail-outline" size={20} color="#16A34A" />

                    <TextInput
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Enter your email"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!loading}
                        className="h-14 flex-1 px-3 text-gray-900"
                    />
                </View>
            </View>

            {/* Password Input */}
            <View>
                <Text className="mb-2 font-semibold text-gray-700">
                    Password
                </Text>

                <View className="flex-row items-center rounded-xl border border-gray-200 bg-gray-50 px-4">
                    <Ionicons name="lock-closed-outline" size={20} color="#16A34A" />

                    <TextInput
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Enter your password"
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        editable={!loading}
                        className="h-14 flex-1 px-3 text-gray-900"
                    />

                    <Pressable
                        onPress={() => setShowPassword(!showPassword)}
                        hitSlop={10}
                        disabled={loading}
                    >
                        <Ionicons
                            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                            size={21}
                            color="#6B7280"
                        />
                    </Pressable>
                </View>
            </View>

            {/* Forgot Password */}
            <Pressable
                onPress={() => console.log('Forgot password pressed')}
                className="self-end"
                disabled={loading}
            >
                <Text className="font-semibold text-green-700">
                    Forgot Password?
                </Text>
            </Pressable>

            {/* Error Message */}
            {error ? (
                <Text className="text-center text-sm font-medium text-red-600">
                    {error}
                </Text>
            ) : null}

            {/* Login Button */}
            <Pressable
                onPress={handleLogin}
                disabled={loading}
                className={`mt-2 items-center rounded-full py-4 ${loading ? 'bg-green-400' : 'bg-green-600 active:bg-green-700'
                    }`}
            >
                {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                ) : (
                    <Text className="text-base font-bold text-white">
                        Log In
                    </Text>
                )}
            </Pressable>

        </View>
    );
}
