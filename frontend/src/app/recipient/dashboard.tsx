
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

const donationCategories = [
    {
        id: 1,
        title: 'Cooked Meals',
        icon: 'restaurant-outline' as const,
    },
    {
        id: 2,
        title: 'Fruits',
        icon: 'nutrition-outline' as const,
    },
    {
        id: 3,
        title: 'Vegetables',
        icon: 'leaf-outline' as const,
    },
    {
        id: 4,
        title: 'Bakery',
        icon: 'cafe-outline' as const,
    },
];

export default function RecipientDashboard() {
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
                contentContainerClassName="pb-8"
            >

                {/* Header */}
                <View className="mt-5 flex-row items-center justify-between">
                    <View>
                        <Text className="text-sm text-gray-500">
                            Welcome back,
                        </Text>

                        <Text className="text-2xl font-extrabold text-gray-900">
                            {user?.fullName || 'Food Recipient'} 👋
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
                            {user?.fullName || 'Food Recipient'}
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
                        Find Food, Share Hope!
                    </Text>

                    <Text className="mt-2 text-sm leading-6 text-green-50">
                        Discover available food donations from generous
                        people and organizations near your community.
                    </Text>

                    <View className="mt-5 flex-row items-center">
                        <Ionicons name="heart" size={20} color="white" />
                        <Text className="ml-2 font-semibold text-white">
                            Every meal makes a difference.
                        </Text>
                    </View>
                </View>

                {/* Statistics */}
                <Text className="mt-8 text-lg font-bold text-gray-900">
                    Your Activity
                </Text>

                <View className="mt-4 flex-row gap-3">
                    <View className="flex-1 rounded-2xl bg-white p-4">
                        <Ionicons
                            name="paper-plane-outline"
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

                    <View className="flex-1 rounded-2xl bg-white p-4">
                        <Ionicons
                            name="checkmark-circle-outline"
                            size={25}
                            color="#16A34A"
                        />

                        <Text className="mt-3 text-2xl font-extrabold text-gray-900">
                            0
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                            Received
                        </Text>
                    </View>
                </View>

                {/* Food Categories */}
                <Text className="mt-8 text-lg font-bold text-gray-900">
                    Explore Categories
                </Text>

                <View className="mt-4 flex-row flex-wrap justify-between gap-y-4">
                    {donationCategories.map((category) => (
                        <Pressable
                            key={category.id}
                            className="w-[48%] flex-row items-center rounded-2xl bg-white p-4"
                        >
                            <View className="h-11 w-11 items-center justify-center rounded-xl bg-green-100">
                                <Ionicons
                                    name={category.icon}
                                    size={23}
                                    color="#16A34A"
                                />
                            </View>

                            <Text className="ml-3 flex-1 text-sm font-semibold text-gray-800">
                                {category.title}
                            </Text>
                        </Pressable>
                    ))}
                </View>

                {/* Find Donations */}
                <View className="mt-8 rounded-2xl border border-green-100 bg-white p-5">
                    <View className="flex-row items-center">
                        <Ionicons
                            name="search-outline"
                            size={27}
                            color="#16A34A"
                        />

                        <View className="ml-3 flex-1">
                            <Text className="font-bold text-gray-900">
                                Find Available Food
                            </Text>

                            <Text className="mt-1 text-xs text-gray-500">
                                Explore food donations available for pickup.
                            </Text>
                        </View>
                    </View>

                    <Pressable
                        onPress={() => router.push('/recipient/donations')}
                        className="mt-5 items-center rounded-full bg-green-600 py-3"
                    >
                        <Text className="font-bold text-white">
                            Browse Donations
                        </Text>
                    </Pressable>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}
