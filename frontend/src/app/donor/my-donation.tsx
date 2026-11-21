
import { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    Pressable,
    ActivityIndicator,
    Image,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useAuth } from '../../contexts/AuthContent';
import {
    getMyDonations,
    updateDonationRequestStatus,
} from '../../services/donation.service';

interface DonationImage {
    id: string;
    imageUrl: string;
    donationId: string;
}

interface DonationRequest {
    id: string;
    message: string | null;
    status: string;
    createdAt: string;
    recipient: {
        id: string;
        fullName: string;
        email: string;
        phone: string | null;
    };
}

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
    images: DonationImage[];
    requests: DonationRequest[];
}

export default function MyDonations() {
    const { token } = useAuth();

    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingRequestId, setUpdatingRequestId] = useState<string | null>(null);

    const fetchMyDonations = async () => {
        if (!token) {
            setError('Please login again.');
            setLoading(false);
            return;
        }

        try {
            setError('');
            const response = await getMyDonations(token);
            setDonations(response.data || []);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Failed to fetch your donations.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyDonations();
    }, [token]);

    const handleRequestStatus = (
        donationId: string,
        requestId: string,
        status: 'ACCEPTED' | 'REJECTED'
    ) => {
        const action = status === 'ACCEPTED' ? 'accept' : 'reject';

        Alert.alert(
            `${status === 'ACCEPTED' ? 'Accept' : 'Reject'} Request`,
            `Are you sure you want to ${action} this food request?`,
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: status === 'ACCEPTED' ? 'Accept' : 'Reject',
                    style: status === 'REJECTED' ? 'destructive' : 'default',
                    onPress: async () => {
                        if (!token) return;

                        try {
                            setUpdatingRequestId(requestId);

                            await updateDonationRequestStatus(
                                donationId,
                                requestId,
                                status,
                                token
                            );

                            Alert.alert(
                                'Success',
                                `Request ${action}ed successfully.`
                            );

                            await fetchMyDonations();
                        } catch (err) {
                            Alert.alert(
                                'Error',
                                err instanceof Error
                                    ? err.message
                                    : 'Failed to update request.'
                            );
                        } finally {
                            setUpdatingRequestId(null);
                        }
                    },
                },
            ]
        );
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'AVAILABLE':
            case 'ACCEPTED':
                return 'bg-green-100 text-green-700';
            case 'REQUESTED':
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-700';
            case 'COMPLETED':
                return 'bg-gray-200 text-gray-700';
            case 'EXPIRED':
            case 'REJECTED':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
            <View className="flex-row items-center px-5 py-4">
                <Pressable
                    onPress={() => router.replace('/donor/dashboard')}
                    className="mr-4 h-10 w-10 items-center justify-center rounded-full bg-white"
                >
                    <Ionicons name="arrow-back" size={22} color="#111827" />
                </Pressable>

                <View>
                    <Text className="text-xl font-bold text-gray-900">
                        My Donations
                    </Text>
                    <Text className="text-sm text-gray-500">
                        Manage your shared food
                    </Text>
                </View>
            </View>

            {loading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#16A34A" />
                    <Text className="mt-3 text-gray-500">
                        Loading donations...
                    </Text>
                </View>
            ) : error ? (
                <View className="flex-1 items-center justify-center px-6">
                    <Text className="text-center text-gray-700">{error}</Text>

                    <Pressable
                        onPress={() => {
                            setLoading(true);
                            fetchMyDonations();
                        }}
                        className="mt-4 rounded-xl bg-green-600 px-6 py-3"
                    >
                        <Text className="font-semibold text-white">
                            Try Again
                        </Text>
                    </Pressable>
                </View>
            ) : donations.length === 0 ? (
                <View className="flex-1 items-center justify-center px-6">
                    <Ionicons
                        name="fast-food-outline"
                        size={65}
                        color="#9CA3AF"
                    />
                    <Text className="mt-4 text-xl font-bold text-gray-800">
                        No Donations Yet
                    </Text>
                    <Text className="mt-2 text-center text-gray-500">
                        Your published food donations will appear here.
                    </Text>

                    <Pressable
                        onPress={() => router.push('/donor/create-donation')}
                        className="mt-5 rounded-xl bg-green-600 px-6 py-3"
                    >
                        <Text className="font-semibold text-white">
                            Create Donation
                        </Text>
                    </Pressable>
                </View>
            ) : (
                <ScrollView
                    className="flex-1 px-5"
                    showsVerticalScrollIndicator={false}
                >
                    <Text className="mb-4 text-sm text-gray-500">
                        Total donations: {donations.length}
                    </Text>

                    {donations.map((donation) => (
                        <View
                            key={donation.id}
                            className="mb-5 overflow-hidden rounded-2xl bg-white"
                        >
                            {donation.images.length > 0 ? (
                                <Image
                                    source={{ uri: donation.images[0].imageUrl }}
                                    className="h-48 w-full"
                                    resizeMode="cover"
                                />
                            ) : (
                                <View className="h-40 items-center justify-center bg-gray-100">
                                    <Ionicons
                                        name="image-outline"
                                        size={45}
                                        color="#9CA3AF"
                                    />
                                    <Text className="mt-2 text-gray-400">
                                        No image available
                                    </Text>
                                </View>
                            )}

                            <View className="p-4">
                                <View className="flex-row items-start justify-between">
                                    <Text className="flex-1 text-lg font-bold text-gray-900">
                                        {donation.title}
                                    </Text>

                                    <View
                                        className={`ml-2 rounded-full px-3 py-1 ${getStatusColor(donation.status)}`}
                                    >
                                        <Text className="text-xs font-semibold">
                                            {donation.status}
                                        </Text>
                                    </View>
                                </View>

                                <Text className="mt-2 text-sm text-gray-600">
                                    {donation.description}
                                </Text>

                                <View className="mt-4 gap-2">
                                    <Text className="text-sm text-gray-700">
                                        Category: {donation.category.replace('_', ' ')}
                                    </Text>

                                    <Text className="text-sm text-gray-700">
                                        Quantity: {donation.quantity} {donation.unit}
                                    </Text>

                                    <Text className="text-sm text-gray-700">
                                        Pickup: {donation.pickupAddress}
                                    </Text>
                                </View>

                                {/* Recipient Requests */}
                                <View className="mt-5 border-t border-gray-100 pt-4">
                                    <Text className="mb-3 text-base font-bold text-gray-900">
                                        Food Requests ({donation.requests.length})
                                    </Text>

                                    {donation.requests.length === 0 ? (
                                        <Text className="text-sm text-gray-500">
                                            No recipients have requested this donation yet.
                                        </Text>
                                    ) : (
                                        donation.requests.map((request) => (
                                            <View
                                                key={request.id}
                                                className="mb-3 rounded-xl bg-gray-50 p-3"
                                            >
                                                <Text className="font-bold text-gray-900">
                                                    {request.recipient.fullName}
                                                </Text>

                                                <Text className="mt-1 text-sm text-gray-600">
                                                    {request.recipient.email}
                                                </Text>

                                                <Text className="mt-1 text-sm text-gray-600">
                                                    Phone: {request.recipient.phone || 'Not provided'}
                                                </Text>

                                                <Text className="mt-2 text-sm text-gray-700">
                                                    Message: {request.message || 'No message provided'}
                                                </Text>

                                                <View className="mt-3 self-start rounded-full px-3 py-1 bg-gray-200">
                                                    <Text className="text-xs font-semibold text-gray-700">
                                                        {request.status}
                                                    </Text>
                                                </View>

                                                {request.status === 'PENDING' && (
                                                    <View className="mt-3 flex-row gap-2">
                                                        <Pressable
                                                            disabled={updatingRequestId !== null}
                                                            onPress={() =>
                                                                handleRequestStatus(
                                                                    donation.id,
                                                                    request.id,
                                                                    'ACCEPTED'
                                                                )
                                                            }
                                                            className="flex-1 items-center rounded-lg bg-green-600 py-3"
                                                        >
                                                            {updatingRequestId === request.id ? (
                                                                <ActivityIndicator color="white" />
                                                            ) : (
                                                                <Text className="font-semibold text-white">
                                                                    Accept
                                                                </Text>
                                                            )}
                                                        </Pressable>

                                                        <Pressable
                                                            disabled={updatingRequestId !== null}
                                                            onPress={() =>
                                                                handleRequestStatus(
                                                                    donation.id,
                                                                    request.id,
                                                                    'REJECTED'
                                                                )
                                                            }
                                                            className="flex-1 items-center rounded-lg bg-red-100 py-3"
                                                        >
                                                            <Text className="font-semibold text-red-600">
                                                                Reject
                                                            </Text>
                                                        </Pressable>
                                                    </View>
                                                )}
                                            </View>
                                        ))
                                    )}
                                </View>
                            </View>
                        </View>
                    ))}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}
