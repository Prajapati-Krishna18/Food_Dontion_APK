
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
        color: '#168447',
        background: '#E4F7EB',
    },
    {
        id: 2,
        title: 'Fruits',
        icon: 'nutrition-outline' as const,
        color: '#E58B28',
        background: '#FFF1DD',
    },
    {
        id: 3,
        title: 'Vegetables',
        icon: 'leaf-outline' as const,
        color: '#168447',
        background: '#E4F7EB',
    },
    {
        id: 4,
        title: 'Bakery',
        icon: 'cafe-outline' as const,
        color: '#8B65C7',
        background: '#F0EAFE',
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

    const handleBrowseDonations = () => {
        router.push('/recipient/donations');
    };

    return (
        <SafeAreaView
            className="flex-1 bg-[#F7F9F7]"
            edges={['top']}
        >
            <ScrollView
                className="flex-1"
                contentContainerStyle={{
                    paddingHorizontal: 22,
                    paddingTop: 18,
                    paddingBottom: 35,
                }}
                showsVerticalScrollIndicator={false}
            >
                {/* HEADER */}
                <View className="flex-row items-center justify-between">
                    <View className="flex-1 pr-3">
                        <Text className="text-sm font-medium text-gray-500">
                            Welcome back,
                        </Text>

                        <Text
                            className="mt-1 text-2xl font-extrabold text-[#17251C]"
                            numberOfLines={1}
                        >
                            {user?.fullName || 'Food Recipient'} 👋
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                            Let's find something good today.
                        </Text>
                    </View>

                    <Pressable
                        onPress={() =>
                            setShowProfileMenu(!showProfileMenu)
                        }
                        className="h-14 w-14 items-center justify-center rounded-full bg-[#DDF6E5]"
                    >
                        <Ionicons
                            name="person"
                            size={27}
                            color="#168447"
                        />
                    </Pressable>
                </View>

                {/* PROFILE MENU */}
                {showProfileMenu && (
                    <View className="mt-4 self-end w-64 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <View className="flex-row items-center">
                            <View className="h-11 w-11 items-center justify-center rounded-full bg-[#E4F7EB]">
                                <Ionicons
                                    name="person"
                                    size={22}
                                    color="#168447"
                                />
                            </View>

                            <View className="ml-3 flex-1">
                                <Text
                                    className="font-bold text-gray-900"
                                    numberOfLines={1}
                                >
                                    {user?.fullName || 'Food Recipient'}
                                </Text>

                                <Text
                                    className="mt-1 text-xs text-gray-500"
                                    numberOfLines={1}
                                >
                                    {user?.email || ''}
                                </Text>
                            </View>
                        </View>

                        <View className="my-4 h-px bg-gray-100" />

                        <Pressable
                            onPress={handleLogout}
                            className="flex-row items-center"
                        >
                            <Ionicons
                                name="log-out-outline"
                                size={23}
                                color="#DC2626"
                            />

                            <Text className="ml-3 font-bold text-red-600">
                                Logout
                            </Text>
                        </Pressable>
                    </View>
                )}

                {/* HERO BANNER */}
                <View className="mt-8 overflow-hidden rounded-[28px] bg-[#168447] p-6">
                    <View className="flex-row items-start justify-between">
                        <View className="flex-1 pr-1">
                            <View className="self-start rounded-full bg-white/20 px-3 py-1">
                                <Text className="text-xs font-semibold text-white">
                                    FOODSHARE COMMUNITY
                                </Text>
                            </View>

                            <Text className="mt-5 text-[26px] font-extrabold leading-[34px] text-white">
                                Find Food,{"\n"}Share Hope!
                            </Text>

                            <Text className="mt-3 text-sm leading-6 text-green-50">
                                Discover available food donations from
                                generous people and organizations near
                                your community.
                            </Text>

                            <View className="mt-5 flex-row items-center">
                                <Ionicons
                                    name="heart"
                                    size={22}
                                    color="#FFFFFF"
                                />

                                <Text className="ml-2 flex-1 text-sm font-bold text-white">
                                    Every meal makes a difference.
                                </Text>
                            </View>
                        </View>

                        <View className="ml-1 h-14 w-14 items-center justify-center rounded-full bg-white/15">
                            <Ionicons
                                name="leaf"
                                size={34}
                                color="#FFFFFF"
                            />
                        </View>
                    </View>

                    <View className="absolute -bottom-12 -right-8 h-36 w-36 rounded-full border-[18px] border-white/10" />
                </View>

                {/* ACTIVITY HEADING */}
                <View className="mt-9 flex-row items-center justify-between">
                    <View>
                        <Text className="text-xl font-extrabold text-[#17251C]">
                            Your Activity
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                            Track your food requests
                        </Text>
                    </View>

                    <View className="rounded-full bg-[#E4F7EB] p-3">
                        <Ionicons
                            name="stats-chart-outline"
                            size={19}
                            color="#168447"
                        />
                    </View>
                </View>

                {/* STATISTICS */}
                <View className="mt-5 flex-row gap-3">
                    <View className="flex-1 rounded-[22px] border border-gray-100 bg-white p-4">
                        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-[#E4F7EB]">
                            <Ionicons
                                name="paper-plane-outline"
                                size={25}
                                color="#168447"
                            />
                        </View>

                        <Text className="mt-4 text-3xl font-extrabold text-[#17251C]">
                            0
                        </Text>

                        <Text className="mt-1 text-sm font-medium text-gray-500">
                            Requests
                        </Text>
                    </View>

                    <View className="flex-1 rounded-[22px] border border-gray-100 bg-white p-4">
                        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-[#E4F7EB]">
                            <Ionicons
                                name="checkmark-circle-outline"
                                size={25}
                                color="#168447"
                            />
                        </View>

                        <Text className="mt-4 text-3xl font-extrabold text-[#17251C]">
                            0
                        </Text>

                        <Text className="mt-1 text-sm font-medium text-gray-500">
                            Received
                        </Text>
                    </View>
                </View>

                {/* EXPLORE CATEGORIES */}
                <View className="mt-9">
                    <Text className="text-xl font-extrabold text-[#17251C]">
                        Explore Categories
                    </Text>

                    <Text className="mt-1 text-xs text-gray-500">
                        Discover different types of food
                    </Text>

                    <View className="mt-5 flex-row flex-wrap justify-between gap-y-4">
                        {donationCategories.map((category) => (
                            <Pressable
                                key={category.id}
                                onPress={handleBrowseDonations}
                                className="w-[48%] flex-row items-center rounded-[22px] border border-gray-100 bg-white p-3"
                                style={({ pressed }) => ({
                                    opacity: pressed ? 0.7 : 1,
                                })}
                            >
                                <View
                                    className="h-12 w-12 items-center justify-center rounded-2xl"
                                    style={{
                                        backgroundColor: category.background,
                                    }}
                                >
                                    <Ionicons
                                        name={category.icon}
                                        size={25}
                                        color={category.color}
                                    />
                                </View>

                                <Text className="ml-3 flex-1 text-sm font-bold text-[#17251C]">
                                    {category.title}
                                </Text>
                            </Pressable>
                        ))}
                    </View>
                </View>

                {/* FIND AVAILABLE FOOD */}
                <View className="mt-9 rounded-[25px] border border-green-100 bg-white p-5">
                    <View className="flex-row items-center">
                        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-[#E4F7EB]">
                            <Ionicons
                                name="search-outline"
                                size={28}
                                color="#168447"
                            />
                        </View>

                        <View className="ml-3 flex-1">
                            <Text className="text-base font-extrabold text-[#17251C]">
                                Find Available Food
                            </Text>

                            <Text className="mt-1 text-xs leading-5 text-gray-500">
                                Explore food donations available for pickup.
                            </Text>
                        </View>
                    </View>

                    <Pressable
                        onPress={handleBrowseDonations}
                        className="mt-6 flex-row items-center justify-center rounded-full bg-[#168447] py-4"
                        style={({ pressed }) => ({
                            opacity: pressed ? 0.8 : 1,
                        })}
                    >
                        <Text className="text-base font-extrabold text-white">
                            Browse Donations
                        </Text>

                        <Ionicons
                            name="arrow-forward"
                            size={19}
                            color="#FFFFFF"
                            style={{ marginLeft: 9 }}
                        />
                    </Pressable>
                </View>

                {/* FOOTER MESSAGE */}
                <View className="mt-6 flex-row items-center rounded-2xl bg-[#EAF7EE] p-4">
                    <Ionicons
                        name="heart"
                        size={22}
                        color="#168447"
                    />

                    <Text className="ml-3 flex-1 text-xs leading-5 text-[#39724E]">
                        Good food deserves a good purpose. Be part of
                        the FoodShare movement!
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
