
import { useCallback, useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    Pressable,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useAuth } from '../../contexts/AuthContent';
import { getDonations } from '../../services/donation.service';

interface Donation {
    id: string;
    title: string;
    description: string;
    category: string;
    quantity: number;
    unit: string;
    pickupAddress: string;
    preparedAt: string;
    expiryAt: string;
    status: string;
    donor: {
        fullName: string;
    };
}

const categoryIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
    COOKED_MEALS: 'restaurant-outline',
    FRUITS: 'nutrition-outline',
    VEGETABLES: 'leaf-outline',
    BAKERY: 'cafe-outline',
    DAIRY: 'water-outline',
    OTHER: 'fast-food-outline',
};

const formatCategory = (category: string) =>
    category.replace(/_/g, ' ');

const formatExpiry = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Not available';
    }

    return parsedDate.toLocaleString();
};

export default function DonationsScreen() {
    const { token } = useAuth();

    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const fetchDonations = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError('');

            if (!token) {
                setError('Please login to view donations.');
                setDonations([]);
                return;
            }

            const response = await getDonations(token);
            setDonations(response.data || []);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to load donations.'
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token]);

    useEffect(() => {
        fetchDonations();
    }, [fetchDonations]);

    const handleViewDetails = (donation: Donation) => {
        // Connect this button to your existing donation details route
        // after confirming its actual route and screen.
        console.log('Selected donation:', donation.id);
    };

    const renderDonationCard = (donation: Donation) => {
        const icon =
            categoryIcons[donation.category] || 'fast-food-outline';

        return (
            <View
                key={donation.id}
                className="mb-5 rounded-[26px] border border-gray-100 bg-white p-5"
                style={{
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 3 },
                    shadowOpacity: 0.035,
                    shadowRadius: 10,
                    elevation: 2,
                }}
            >
                {/* Card heading */}
                <View className="flex-row items-start justify-between">
                    <View className="flex-1 pr-3">
                        <Text className="text-xl font-extrabold text-[#17251C]">
                            {donation.title}
                        </Text>

                        <Text className="mt-2 text-sm font-medium text-[#168447]">
                            {formatCategory(donation.category)}
                        </Text>
                    </View>

                    <View className="flex-row items-center rounded-full bg-[#E3F8EA] px-3 py-2">
                        <View className="mr-2 h-2 w-2 rounded-full bg-[#168447]" />
                        <Text className="text-xs font-bold text-[#168447]">
                            Available
                        </Text>
                    </View>
                </View>

                {/* Description */}
                <Text className="mt-5 text-sm leading-6 text-gray-600">
                    {donation.description}
                </Text>

                {/* Donation information */}
                <View className="mt-5 gap-4">
                    <View className="flex-row items-center">
                        <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#E7F7EC]">
                            <Ionicons
                                name="fast-food-outline"
                                size={20}
                                color="#168447"
                            />
                        </View>

                        <Text className="ml-3 flex-1 text-sm font-medium text-gray-700">
                            {donation.quantity} {donation.unit}
                        </Text>
                    </View>

                    <View className="flex-row items-center">
                        <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#E7F7EC]">
                            <Ionicons
                                name="location-outline"
                                size={20}
                                color="#168447"
                            />
                        </View>

                        <Text className="ml-3 flex-1 text-sm font-medium text-gray-700">
                            {donation.pickupAddress}
                        </Text>
                    </View>

                    <View className="flex-row items-center">
                        <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#E7F7EC]">
                            <Ionicons
                                name="person-outline"
                                size={20}
                                color="#168447"
                            />
                        </View>

                        <Text className="ml-3 flex-1 text-sm font-medium text-gray-700">
                            Donated by {donation.donor?.fullName || 'Donor'}
                        </Text>
                    </View>

                    <View className="flex-row items-center">
                        <View className="h-9 w-9 items-center justify-center rounded-xl bg-[#E7F7EC]">
                            <Ionicons
                                name="time-outline"
                                size={20}
                                color="#168447"
                            />
                        </View>

                        <Text className="ml-3 flex-1 text-sm font-medium text-gray-700">
                            Expires: {formatExpiry(donation.expiryAt)}
                        </Text>
                    </View>
                </View>

                {/* View Details */}
                <Pressable
                    onPress={() => handleViewDetails(donation)}
                    className="mt-6 flex-row items-center justify-center rounded-full bg-[#169B50] py-4"
                    style={({ pressed }) => ({
                        opacity: pressed ? 0.8 : 1,
                    })}
                >
                    <Text className="text-base font-extrabold text-white">
                        View Details
                    </Text>

                    <Ionicons
                        name="arrow-forward"
                        size={19}
                        color="white"
                        style={{ marginLeft: 9 }}
                    />
                </Pressable>
            </View>
        );
    };

    return (
        <SafeAreaView
            className="flex-1 bg-[#F7F9F7]"
            edges={['top']}
        >
            {/* HEADER */}
            <View className="flex-row items-center px-5 pb-5 pt-3">
                <Pressable
                    onPress={() => router.replace('/recipient/dashboard')}
                    className="mr-4 h-12 w-12 items-center justify-center rounded-full bg-[#DDF6E5]"
                >
                    <Ionicons
                        name="arrow-back"
                        size={25}
                        color="#168447"
                    />
                </Pressable>

                <View className="flex-1">
                    <Text className="text-xl font-extrabold text-[#17251C]">
                        Available Donations
                    </Text>

                    <Text className="mt-1 text-xs text-gray-500">
                        Find food shared by generous donors
                    </Text>
                </View>

                <Pressable
                    onPress={() => fetchDonations(true)}
                    disabled={loading || refreshing}
                    className="h-11 w-11 items-center justify-center"
                >
                    <Ionicons
                        name="refresh-outline"
                        size={27}
                        color="#168447"
                    />
                </Pressable>
            </View>

            {/* DONATION LIST */}
            <ScrollView
                className="flex-1"
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 12,
                    paddingBottom: 35,
                    flexGrow: 1,
                }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchDonations(true)}
                        tintColor="#168447"
                        colors={['#168447']}
                    />
                }
            >
                {loading ? (
                    <View className="flex-1 items-center justify-center">
                        <ActivityIndicator
                            size="large"
                            color="#168447"
                        />
                        <Text className="mt-4 text-sm text-gray-500">
                            Loading available donations...
                        </Text>
                    </View>
                ) : error ? (
                    <View className="flex-1 items-center justify-center px-5">
                        <View className="h-16 w-16 items-center justify-center rounded-full bg-red-50">
                            <Ionicons
                                name="alert-circle-outline"
                                size={35}
                                color="#DC2626"
                            />
                        </View>

                        <Text className="mt-4 text-center text-base font-bold text-gray-900">
                            Unable to load donations
                        </Text>

                        <Text className="mt-2 text-center text-sm leading-6 text-gray-500">
                            {error}
                        </Text>

                        <Pressable
                            onPress={() => fetchDonations()}
                            className="mt-5 rounded-full bg-[#168447] px-8 py-3"
                        >
                            <Text className="font-bold text-white">
                                Try Again
                            </Text>
                        </Pressable>
                    </View>
                ) : donations.length === 0 ? (
                    <View className="flex-1 items-center justify-center px-5">
                        <View className="h-20 w-20 items-center justify-center rounded-full bg-[#E4F7EB]">
                            <Ionicons
                                name="fast-food-outline"
                                size={40}
                                color="#168447"
                            />
                        </View>

                        <Text className="mt-5 text-lg font-extrabold text-[#17251C]">
                            No Donations Available
                        </Text>

                        <Text className="mt-2 text-center text-sm leading-6 text-gray-500">
                            There are currently no available food donations.
                            Please check again later.
                        </Text>

                        <Pressable
                            onPress={() => fetchDonations()}
                            className="mt-5 rounded-full bg-[#168447] px-7 py-3"
                        >
                            <Text className="font-bold text-white">
                                Refresh Donations
                            </Text>
                        </Pressable>
                    </View>
                ) : (
                    <>
                        <View className="mb-5 flex-row items-center justify-between">
                            <Text className="text-sm text-gray-500">
                                {donations.length} donation(s) available
                            </Text>

                            <View className="flex-row items-center">
                                <Ionicons
                                    name="checkmark-circle"
                                    size={15}
                                    color="#168447"
                                />
                                <Text className="ml-1 text-xs font-semibold text-[#168447]">
                                    Fresh listings
                                </Text>
                            </View>
                        </View>

                        {donations.map(renderDonationCard)}
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
