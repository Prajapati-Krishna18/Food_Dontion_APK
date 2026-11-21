
import { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    Pressable,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useAuth } from '../../contexts/AuthContent';

export default function DonorDashboard() {
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    const { user, logout } = useAuth();

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                        router.replace('/');
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
            <ScrollView
                className="flex-1 px-5"
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View className="mt-5 flex-row items-center justify-between">
                    <View>
                        <Text className="text-sm text-gray-500">
                            Welcome back,
                        </Text>

                        <Text className="text-2xl font-extrabold text-gray-900">
                            {user?.fullName || 'Food Donor'} 👋
                        </Text>
                    </View>

                    {/* Profile Button */}
                    <Pressable
                        onPress={() => setShowProfileMenu(!showProfileMenu)}
                        className="h-12 w-12 items-center justify-center rounded-full bg-green-100"
                    >
                        <Ionicons
                            name="person"
                            size={25}
                            color="#16A34A"
                        />
                    </Pressable>
                </View>

                {/* Profile Menu */}
                {showProfileMenu && (
                    <View className="mt-3 self-end rounded-xl bg-white p-4 shadow-sm">
                        <Text className="mb-3 font-semibold text-gray-900">
                            {user?.fullName || 'Food Donor'}
                        </Text>

                        <Text className="mb-3 text-xs text-gray-500">
                            {user?.email || ''}
                        </Text>

                        <Pressable
                            onPress={handleLogout}
                            className="flex-row items-center border-t border-gray-100 pt-3"
                        >
                            <Ionicons
                                name="log-out-outline"
                                size={21}
                                color="#DC2626"
                            />

                            <Text className="ml-2 font-semibold text-red-600">
                                Logout
                            </Text>
                        </Pressable>
                    </View>
                )}

                {/* Welcome Card */}
                <View className="mt-7 rounded-3xl bg-green-600 p-6">
                    <Text className="text-xl font-bold text-white">
                        Share Food, Spread Happiness!
                    </Text>

                    <Text className="mt-2 text-sm leading-6 text-green-50">
                        Your surplus food can become someone's next meal.
                        Start donating today.
                    </Text>
                </View>

                {/* Statistics */}
                <Text className="mt-8 text-lg font-bold text-gray-900">
                    Your Activity
                </Text>

                <View className="mt-4 flex-row gap-3">
                    <View className="flex-1 rounded-2xl bg-white p-4">
                        <Ionicons
                            name="fast-food-outline"
                            size={25}
                            color="#16A34A"
                        />

                        <Text className="mt-3 text-2xl font-extrabold text-gray-900">
                            0
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                            Donations
                        </Text>
                    </View>

                    <View className="flex-1 rounded-2xl bg-white p-4">
                        <Ionicons
                            name="people-outline"
                            size={25}
                            color="#16A34A"
                        />

                        <Text className="mt-3 text-2xl font-extrabold text-gray-900">
                            0
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                            Requests
                        </Text>
                    </View>
                </View>

                {/* Quick Actions */}
                <Text className="mt-8 text-lg font-bold text-gray-900">
                    Quick Actions
                </Text>

                {/* Create Donation */}
                <Pressable
                    onPress={() => router.push('/donor/create-donation')}
                    className="mt-4 flex-row items-center rounded-2xl bg-white p-4"
                >
                    <View className="h-12 w-12 items-center justify-center rounded-xl bg-green-100">
                        <Ionicons
                            name="add-circle-outline"
                            size={27}
                            color="#16A34A"
                        />
                    </View>

                    <View className="ml-3 flex-1">
                        <Text className="font-bold text-gray-900">
                            Create Donation
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                            Share your surplus food with others.
                        </Text>
                    </View>

                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color="#9CA3AF"
                    />
                </Pressable>

                {/* My Donations */}
                <Pressable
                    onPress={() => router.push('/donor/my-donation')}
                    className="mt-3 mb-8 flex-row items-center rounded-2xl bg-white p-4"
                >
                    <View className="h-12 w-12 items-center justify-center rounded-xl bg-green-100">
                        <Ionicons
                            name="list-outline"
                            size={27}
                            color="#16A34A"
                        />
                    </View>

                    <View className="ml-3 flex-1">
                        <Text className="font-bold text-gray-900">
                            My Donations
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                            View and manage your donations.
                        </Text>
                    </View>

                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color="#9CA3AF"
                    />
                </Pressable>
            </ScrollView>
        </SafeAreaView>
    );
}