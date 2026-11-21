
import { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    Pressable,
    ActivityIndicator,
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

export default function DonationsScreen() {
    const { token } = useAuth();

    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchDonations = async () => {
        try {
            setLoading(true);
            setError('');

            if (!token) {
                setError('Please login to view donations.');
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
        }
    };

    useEffect(() => {
        fetchDonations();
    }, [token]);

    return (
        <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>

            {/* Header */}
            <View className="flex-row items-center px-5 py-4">
                <Pressable
                    onPress={() => router.replace('/recipient/dashboard')}
                    className="mr-4 h-10 w-10 items-center justify-center rounded-full bg-green-100"
                >
                    <Ionicons
                        name="arrow-back"
                        size={22}
                        color="#16A34A"
                    />
                </Pressable>

                <View className="flex-1">
                    <Text className="text-xl font-bold text-gray-900">
                        Available Donations
                    </Text>

                    <Text className="text-xs text-gray-500">
                        Find food shared by generous donors
                    </Text>
                </View>

                <Pressable onPress={fetchDonations}>
                    <Ionicons
                        name="refresh-outline"
                        size={24}
                        color="#16A34A"
                    />
                </Pressable>
            </View>

            {/* Donation List */}
            <ScrollView
                className="flex-1 px-5"
                showsVerticalScrollIndicator={false}
                contentContainerClassName="pb-8"
            >

                {loading ? (
                    <View className="mt-20 items-center">
                        <ActivityIndicator
                            size="large"
                            color="#16A34A"
                        />

                        <Text className="mt-3 text-gray-500">
                            Loading donations...
                        </Text>
                    </View>
                ) : error ? (
                    <View className="mt-20 items-center">
                        <Ionicons
                            name="alert-circle-outline"
                            size={45}
                            color="#DC2626"
                        />

                        <Text className="mt-3 text-center text-red-600">
                            {error}
                        </Text>

                        <Pressable
                            onPress={fetchDonations}
                            className="mt-5 rounded-full bg-green-600 px-6 py-3"
                        >
                            <Text className="font-bold text-white">
                                Try Again
                            </Text>
                        </Pressable>
                    </View>
                ) : donations.length === 0 ? (
                    <View className="mt-20 items-center">
                        <Ionicons
                            name="fast-food-outline"
                            size={55}
                            color="#16A34A"
                        />

                        <Text className="mt-4 text-lg font-bold text-gray-900">
                            No Donations Available
                        </Text>

                        <Text className="mt-2 text-center text-sm text-gray-500">
                            There are currently no available food donations.
                            Please check again later.
                        </Text>
                    </View>
                ) : (
                    <>
                        <Text className="mb-4 mt-4 text-sm text-gray-500">
                            {donations.length} donation(s) available
                        </Text>

                        {donations.map((donation) => (
                            <View
                                key={donation.id}
                                className="mb-4 rounded-2xl bg-white p-5"
                            >
                                <View className="flex-row items-start justify-between">
                                    <View className="flex-1">
                                        <Text className="text-lg font-bold text-gray-900">
                                            {donation.title}
                                        </Text>

                                        <Text className="mt-1 text-xs text-green-700">
                                            {donation.category}
                                        </Text>
                                    </View>

                                    <View className="rounded-full bg-green-100 px-3 py-1">
                                        <Text className="text-xs font-semibold text-green-700">
                                            Available
                                        </Text>
                                    </View>
                                </View>

                                <Text className="mt-3 text-sm leading-5 text-gray-600">
                                    {donation.description}
                                </Text>

                                <View className="mt-4 gap-3">

                                    <View className="flex-row items-center">
                                        <Ionicons
                                            name="fast-food-outline"
                                            size={19}
                                            color="#16A34A"
                                        />

                                        <Text className="ml-3 text-sm text-gray-700">
                                            {donation.quantity} {donation.unit}
                                        </Text>
                                    </View>

                                    <View className="flex-row items-center">
                                        <Ionicons
                                            name="location-outline"
                                            size={19}
                                            color="#16A34A"
                                        />

                                        <Text className="ml-3 flex-1 text-sm text-gray-700">
                                            {donation.pickupAddress}
                                        </Text>
                                    </View>

                                    <View className="flex-row items-center">
                                        <Ionicons
                                            name="person-outline"
                                            size={19}
                                            color="#16A34A"
                                        />

                                        <Text className="ml-3 text-sm text-gray-700">
                                            Donated by {donation.donor?.fullName || 'Donor'}
                                        </Text>
                                    </View>

                                    <View className="flex-row items-center">
                                        <Ionicons
                                            name="time-outline"
                                            size={19}
                                            color="#16A34A"
                                        />

                                        <Text className="ml-3 flex-1 text-sm text-gray-700">
                                            Expires: {new Date(
                                                donation.expiryAt
                                            ).toLocaleString()}
                                        </Text>
                                    </View>

                                </View>

                                <Pressable
                                    onPress={() => {
                                        console.log(
                                            'Selected donation:',
                                            donation.id
                                        );
                                    }}
                                    className="mt-5 items-center rounded-full bg-green-600 py-3"
                                >
                                    <Text className="font-bold text-white">
                                        View Details
                                    </Text>
                                </Pressable>
                            </View>
                        ))}
                    </>
                )}

            </ScrollView>
        </SafeAreaView>
    );
}
