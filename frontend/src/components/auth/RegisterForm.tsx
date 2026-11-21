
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

import UserRoleSelector, {
    UserRole,
} from './UserRoleSelector';

import { registerUser } from '../../services/auth.service';

export default function RegisterForm() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState<UserRole>('DONOR');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleRegister = async () => {
        setError('');
        setSuccess('');

        if (!name.trim() || !email.trim() || !phone.trim() ||
            !password || !confirmPassword) {
            setError('Please fill all fields.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError('Please enter a valid email address.');
            return;
        }

        if (!/^\d{10}$/.test(phone.trim())) {
            setError('Please enter a valid 10-digit phone number.');
            return;
        }

        try {
            setLoading(true);

            const response = await registerUser({
                fullName: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                password,
                role,
            });

            setSuccess(
                response.message || 'Account created successfully!'
            );

            setTimeout(() => {
                router.replace('/login');
            }, 1200);

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Registration failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="mt-8 gap-5 px-6">

            {/* User Role Selection */}
            <UserRoleSelector
                selectedRole={role}
                onSelectRole={setRole}
            />

            {/* Full Name */}
            <View>
                <Text className="mb-2 font-semibold text-gray-700">
                    Full Name
                </Text>

                <View className="flex-row items-center rounded-xl border border-gray-200 bg-gray-50 px-4">
                    <Ionicons name="person-outline" size={20} color="#16A34A" />

                    <TextInput
                        value={name}
                        onChangeText={setName}
                        placeholder="Enter your full name"
                        autoCapitalize="words"
                        editable={!loading}
                        className="h-14 flex-1 px-3 text-gray-900"
                    />
                </View>
            </View>

            {/* Email */}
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

            {/* Phone */}
            <View>
                <Text className="mb-2 font-semibold text-gray-700">
                    Phone Number
                </Text>

                <View className="flex-row items-center rounded-xl border border-gray-200 bg-gray-50 px-4">
                    <Ionicons name="call-outline" size={20} color="#16A34A" />

                    <TextInput
                        value={phone}
                        onChangeText={setPhone}
                        placeholder="Enter your phone number"
                        keyboardType="phone-pad"
                        maxLength={10}
                        editable={!loading}
                        className="h-14 flex-1 px-3 text-gray-900"
                    />
                </View>
            </View>

            {/* Password */}
            <View>
                <Text className="mb-2 font-semibold text-gray-700">
                    Password
                </Text>

                <View className="flex-row items-center rounded-xl border border-gray-200 bg-gray-50 px-4">
                    <Ionicons name="lock-closed-outline" size={20} color="#16A34A" />

                    <TextInput
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Create a password"
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        editable={!loading}
                        className="h-14 flex-1 px-3 text-gray-900"
                    />

                    <Pressable
                        onPress={() => setShowPassword(!showPassword)}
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

            {/* Confirm Password */}
            <View>
                <Text className="mb-2 font-semibold text-gray-700">
                    Confirm Password
                </Text>

                <View className="flex-row items-center rounded-xl border border-gray-200 bg-gray-50 px-4">
                    <Ionicons name="lock-closed-outline" size={20} color="#16A34A" />

                    <TextInput
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder="Confirm your password"
                        secureTextEntry={!showConfirmPassword}
                        autoCapitalize="none"
                        editable={!loading}
                        className="h-14 flex-1 px-3 text-gray-900"
                    />

                    <Pressable
                        onPress={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                        }
                        disabled={loading}
                    >
                        <Ionicons
                            name={
                                showConfirmPassword
                                    ? 'eye-off-outline'
                                    : 'eye-outline'
                            }
                            size={21}
                            color="#6B7280"
                        />
                    </Pressable>
                </View>
            </View>

            {/* Error Message */}
            {error ? (
                <Text className="text-center text-sm font-medium text-red-600">
                    {error}
                </Text>
            ) : null}

            {/* Success Message */}
            {success ? (
                <Text className="text-center text-sm font-medium text-green-700">
                    {success}
                </Text>
            ) : null}

            {/* Create Account */}
            <Pressable
                onPress={handleRegister}
                disabled={loading}
                className={`mt-2 items-center rounded-full py-4 ${loading ? 'bg-green-400' : 'bg-green-600 active:bg-green-700'
                    }`}
            >
                {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                ) : (
                    <Text className="text-base font-bold text-white">
                        Create Account
                    </Text>
                )}
            </Pressable>

        </View>
    );
}
