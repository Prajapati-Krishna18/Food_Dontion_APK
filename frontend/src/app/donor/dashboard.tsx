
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
                { text: 'Cancel', style: 'cancel' },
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

    const quickActions = [
        {
            title: 'Create Donation',
            subtitle: 'Share surplus food',
            icon: 'add-circle-outline' as const,
            color: '#168447',
            background: '#E4F7EB',
            route: '/donor/create-donation' as const,
        },
        {
            title: 'My Donations',
            subtitle: 'Manage your donations',
            icon: 'fast-food-outline' as const,
            color: '#E58B28',
            background: '#FFF1DD',
            route: '/donor/my-donation' as const,
        },
    ];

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
                            {user?.fullName || 'Food Donor'} 👋
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                            Let's make a difference today.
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
                                    {user?.fullName || 'Food Donor'}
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
                        <View className="flex-1 pr-2">
                            <View className="self-start rounded-full bg-white/20 px-3 py-1">
                                <Text className="text-xs font-semibold text-white">
                                    FOODSHARE COMMUNITY
                                </Text>
                            </View>

                            <Text className="mt-5 text-[25px] font-extrabold leading-[33px] text-white">
                                Share Food.{"\n"}
                                Spread Happiness!
                            </Text>

                            <Text className="mt-3 text-sm leading-6 text-green-50">
                                Your surplus food can become someone's
                                next meal. Start donating today.
                            </Text>

                            <Pressable
                                onPress={() =>
                                    router.push('/donor/create-donation')
                                }
                                className="mt-5 self-start flex-row items-center rounded-full bg-white px-5 py-3"
                            >
                                <Text className="mr-2 font-bold text-[#168447]">
                                    Donate Food
                                </Text>

                                <Ionicons
                                    name="arrow-forward"
                                    size={17}
                                    color="#168447"
                                />
                            </Pressable>
                        </View>

                        <View className="ml-1 h-16 w-16 items-center justify-center rounded-full bg-white/15">
                            <Ionicons
                                name="leaf"
                                size={38}
                                color="#FFFFFF"
                            />
                        </View>
                    </View>

                    <View className="absolute -bottom-12 -right-8 h-36 w-36 rounded-full border-[18px] border-white/10" />
                </View>

                {/* SECTION HEADING */}
                <View className="mt-9 flex-row items-center justify-between">
                    <View>
                        <Text className="text-xl font-extrabold text-[#17251C]">
                            Your Activity
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                            Your contribution at a glance
                        </Text>
                    </View>

                    <View className="rounded-full bg-[#E4F7EB] px-3 py-2">
                        <Ionicons
                            name="stats-chart-outline"
                            size={18}
                            color="#168447"
                        />
                    </View>
                </View>

                {/* STATISTICS */}
                <View className="mt-5 flex-row gap-3">
                    <View className="flex-1 rounded-[22px] border border-gray-100 bg-white p-4">
                        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-[#E4F7EB]">
                            <Ionicons
                                name="fast-food-outline"
                                size={24}
                                color="#168447"
                            />
                        </View>

                        <Text className="mt-4 text-3xl font-extrabold text-[#17251C]">
                            0
                        </Text>

                        <Text className="mt-1 text-sm font-medium text-gray-500">
                            Donations
                        </Text>
                    </View>

                    <View className="flex-1 rounded-[22px] border border-gray-100 bg-white p-4">
                        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF1DD]">
                            <Ionicons
                                name="people-outline"
                                size={24}
                                color="#E58B28"
                            />
                        </View>

                        <Text className="mt-4 text-3xl font-extrabold text-[#17251C]">
                            0
                        </Text>

                        <Text className="mt-1 text-sm font-medium text-gray-500">
                            Requests
                        </Text>
                    </View>
                </View>

                {/* QUICK ACTIONS */}
                <View className="mt-9">
                    <View>
                        <Text className="text-xl font-extrabold text-[#17251C]">
                            Quick Actions
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                            What would you like to do today?
                        </Text>
                    </View>

                    {quickActions.map((action, index) => (
                        <Pressable
                            key={action.title}
                            onPress={() => router.push(action.route)}
                            className="mt-4 flex-row items-center rounded-[22px] border border-gray-100 bg-white p-4"
                            style={({ pressed }) => ({
                                opacity: pressed ? 0.75 : 1,
                            })}
                        >
                            <View
                                className="h-14 w-14 items-center justify-center rounded-2xl"
                                style={{
                                    backgroundColor: action.background,
                                }}
                            >
                                <Ionicons
                                    name={action.icon}
                                    size={29}
                                    color={action.color}
                                />
                            </View>

                            <View className="ml-4 flex-1">
                                <Text className="text-base font-bold text-[#17251C]">
                                    {action.title}
                                </Text>

                                <Text className="mt-1 text-xs text-gray-500">
                                    {action.subtitle}
                                </Text>
                            </View>

                            <Ionicons
                                name="chevron-forward"
                                size={22}
                                color="#9CA3AF"
                            />
                        </Pressable>
                    ))}
                </View>

                {/* BOTTOM MESSAGE */}
                <View className="mt-8 flex-row items-center rounded-2xl bg-[#EAF7EE] p-4">
                    <Ionicons
                        name="heart"
                        size={23}
                        color="#168447"
                    />

                    <Text className="ml-3 flex-1 text-xs leading-5 text-[#39724E]">
                        Every donation matters. Thank you for being part
                        of the FoodShare community!
                    </Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}
