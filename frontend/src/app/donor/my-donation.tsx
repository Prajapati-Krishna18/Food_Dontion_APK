
import { useEffect, useMemo, useState } from 'react';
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

type FilterType = 'ALL' | 'AVAILABLE' | 'EXPIRED';

export default function MyDonations() {
    const { token } = useAuth();

    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingRequestId, setUpdatingRequestId] = useState<string | null>(null);

    const [activeFilter, setActiveFilter] = useState<FilterType>('ALL');
    const [expandedDonationId, setExpandedDonationId] = useState<string | null>(null);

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

    // Donation statistics
    const availableCount = donations.filter(
        (item) => item.status === 'AVAILABLE'
    ).length;

    const expiredCount = donations.filter(
        (item) => item.status === 'EXPIRED'
    ).length;

    const pendingCount = donations.reduce(
        (total, item) =>
            total + item.requests.filter((request) => request.status === 'PENDING').length,
        0
    );

    // Filter donations
    const filteredDonations = useMemo(() => {
        if (activeFilter === 'AVAILABLE') {
            return donations.filter((item) => item.status === 'AVAILABLE');
        }

        if (activeFilter === 'EXPIRED') {
            return donations.filter((item) => item.status === 'EXPIRED');
        }

        return donations;
    }, [donations, activeFilter]);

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

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'AVAILABLE':
            case 'ACCEPTED':
                return {
                    backgroundColor: '#DCFCE7',
                    color: '#15803D',
                };
            case 'REQUESTED':
            case 'PENDING':
                return {
                    backgroundColor: '#FEF3C7',
                    color: '#B45309',
                };
            case 'COMPLETED':
                return {
                    backgroundColor: '#E5E7EB',
                    color: '#4B5563',
                };
            case 'EXPIRED':
            case 'REJECTED':
            case 'CANCELLED':
                return {
                    backgroundColor: '#FEE2E2',
                    color: '#B91C1C',
                };
            default:
                return {
                    backgroundColor: '#F3F4F6',
                    color: '#4B5563',
                };
        }
    };

    const FilterTab = ({
        label,
        value,
        count,
    }: {
        label: string;
        value: FilterType;
        count: number;
    }) => {
        const selected = activeFilter === value;

        return (
            <Pressable
                onPress={() => setActiveFilter(value)}
                className={`mr-2 flex-row items-center rounded-full border px-4 py-3 ${selected
                    ? 'border-green-700 bg-green-700'
                    : 'border-gray-200 bg-white'
                    }`}
            >
                <Text
                    className={`text-sm font-bold ${selected ? 'text-white' : 'text-gray-600'
                        }`}
                >
                    {label}
                </Text>

                <View
                    className={`ml-2 rounded-full px-2 py-0.5 ${selected ? 'bg-white/20' : 'bg-gray-100'
                        }`}
                >
                    <Text
                        className={`text-xs font-bold ${selected ? 'text-white' : 'text-gray-600'
                            }`}
                    >
                        {count}
                    </Text>
                </View>
            </Pressable>
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-[#F7F9F7]" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center justify-between px-5 pb-4 pt-3">
                <View className="flex-row items-center">
                    <Pressable
                        onPress={() => router.replace('/donor/dashboard')}
                        className="mr-3 h-11 w-11 items-center justify-center rounded-full bg-white"
                    >
                        <Ionicons name="arrow-back" size={23} color="#15803D" />
                    </Pressable>

                    <View>
                        <Text className="text-xl font-extrabold text-gray-900">
                            My Donations
                        </Text>
                        <Text className="mt-0.5 text-xs text-gray-500">
                            Manage your shared food
                        </Text>
                    </View>
                </View>

                <Pressable
                    onPress={() => {
                        setLoading(true);
                        fetchMyDonations();
                    }}
                    className="h-11 w-11 items-center justify-center rounded-full bg-white"
                >
                    <Ionicons name="refresh-outline" size={23} color="#15803D" />
                </Pressable>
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
                    <Ionicons name="cloud-offline-outline" size={55} color="#9CA3AF" />
                    <Text className="mt-4 text-center text-gray-700">{error}</Text>

                    <Pressable
                        onPress={() => {
                            setLoading(true);
                            fetchMyDonations();
                        }}
                        className="mt-5 rounded-xl bg-green-700 px-6 py-3"
                    >
                        <Text className="font-bold text-white">Try Again</Text>
                    </Pressable>
                </View>
            ) : (
                <ScrollView
                    className="flex-1"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 35 }}
                >
                    {/* Summary */}
                    <View className="px-5">
                        <Text className="mb-4 text-base font-bold text-gray-900">
                            Overview
                        </Text>

                        <View className="flex-row gap-3">
                            <View className="flex-1 rounded-2xl bg-white p-4">
                                <View className="h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                                    <Ionicons name="fast-food-outline" size={22} color="#16A34A" />
                                </View>
                                <Text className="mt-3 text-2xl font-extrabold text-gray-900">
                                    {donations.length}
                                </Text>
                                <Text className="mt-1 text-xs text-gray-500">
                                    Total Donations
                                </Text>
                            </View>

                            <View className="flex-1 rounded-2xl bg-white p-4">
                                <View className="h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
                                    <Ionicons name="checkmark-circle-outline" size={22} color="#2563EB" />
                                </View>
                                <Text className="mt-3 text-2xl font-extrabold text-gray-900">
                                    {availableCount}
                                </Text>
                                <Text className="mt-1 text-xs text-gray-500">
                                    Available
                                </Text>
                            </View>

                            <View className="flex-1 rounded-2xl bg-white p-4">
                                <View className="h-10 w-10 items-center justify-center rounded-xl bg-orange-50">
                                    <Ionicons name="time-outline" size={22} color="#EA580C" />
                                </View>
                                <Text className="mt-3 text-2xl font-extrabold text-gray-900">
                                    {pendingCount}
                                </Text>
                                <Text className="mt-1 text-xs text-gray-500">
                                    Pending
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Filters */}
                    <View className="mt-7">
                        <View className="mb-3 flex-row items-center justify-between px-5">
                            <Text className="text-base font-bold text-gray-900">
                                Your Food Listings
                            </Text>
                            <Text className="text-xs text-gray-500">
                                {filteredDonations.length} results
                            </Text>
                        </View>

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingHorizontal: 20 }}
                        >
                            <FilterTab
                                label="All"
                                value="ALL"
                                count={donations.length}
                            />
                            <FilterTab
                                label="Available"
                                value="AVAILABLE"
                                count={availableCount}
                            />
                            <FilterTab
                                label="Expired"
                                value="EXPIRED"
                                count={expiredCount}
                            />
                        </ScrollView>
                    </View>

                    {/* Donation Cards */}
                    <View className="mt-5 px-5">
                        {filteredDonations.length === 0 ? (
                            <View className="items-center rounded-3xl bg-white px-6 py-12">
                                <View className="h-16 w-16 items-center justify-center rounded-full bg-green-50">
                                    <Ionicons
                                        name="fast-food-outline"
                                        size={32}
                                        color="#16A34A"
                                    />
                                </View>

                                <Text className="mt-4 text-lg font-bold text-gray-900">
                                    No Donations Found
                                </Text>

                                <Text className="mt-2 text-center text-sm text-gray-500">
                                    There are no donations in this category yet.
                                </Text>

                                {activeFilter === 'ALL' && (
                                    <Pressable
                                        onPress={() => router.push('/donor/create-donation')}
                                        className="mt-5 rounded-full bg-green-700 px-6 py-3"
                                    >
                                        <Text className="font-bold text-white">
                                            Create Donation
                                        </Text>
                                    </Pressable>
                                )}
                            </View>
                        ) : (
                            filteredDonations.map((donation) => {
                                const expanded =
                                    expandedDonationId === donation.id;

                                const pendingRequests = donation.requests.filter(
                                    (request) => request.status === 'PENDING'
                                ).length;

                                const statusStyle = getStatusStyle(donation.status);

                                return (
                                    <View
                                        key={donation.id}
                                        className="mb-5 overflow-hidden rounded-3xl border border-gray-100 bg-white"
                                    >
                                        {/* Image */}
                                        {donation.images.length > 0 ? (
                                            <Image
                                                source={{
                                                    uri: donation.images[0].imageUrl,
                                                }}
                                                className="h-44 w-full"
                                                resizeMode="cover"
                                            />
                                        ) : (
                                            <View className="h-36 items-center justify-center bg-[#F0F3F1]">
                                                <Ionicons
                                                    name="image-outline"
                                                    size={42}
                                                    color="#A3ADA6"
                                                />
                                                <Text className="mt-2 text-sm text-gray-400">
                                                    No image available
                                                </Text>
                                            </View>
                                        )}

                                        <View className="p-4">
                                            {/* Title and Status */}
                                            <View className="flex-row items-center justify-between">
                                                <Text
                                                    numberOfLines={1}
                                                    className="mr-3 flex-1 text-lg font-extrabold text-gray-900"
                                                >
                                                    {donation.title}
                                                </Text>

                                                <View
                                                    style={{
                                                        backgroundColor: statusStyle.backgroundColor,
                                                    }}
                                                    className="rounded-full px-3 py-1.5"
                                                >
                                                    <Text
                                                        style={{
                                                            color: statusStyle.color,
                                                        }}
                                                        className="text-[10px] font-extrabold"
                                                    >
                                                        {donation.status}
                                                    </Text>
                                                </View>
                                            </View>

                                            <Text
                                                numberOfLines={2}
                                                className="mt-2 text-sm leading-5 text-gray-500"
                                            >
                                                {donation.description}
                                            </Text>

                                            {/* Details */}
                                            <View className="mt-4 flex-row flex-wrap gap-y-3">
                                                <View className="w-1/2 flex-row items-center pr-2">
                                                    <Ionicons
                                                        name="pricetag-outline"
                                                        size={17}
                                                        color="#16A34A"
                                                    />
                                                    <Text className="ml-2 text-xs text-gray-600">
                                                        {donation.category.replace(/_/g, ' ')}
                                                    </Text>
                                                </View>

                                                <View className="w-1/2 flex-row items-center">
                                                    <Ionicons
                                                        name="cube-outline"
                                                        size={17}
                                                        color="#16A34A"
                                                    />
                                                    <Text className="ml-2 text-xs text-gray-600">
                                                        {donation.quantity} {donation.unit}
                                                    </Text>
                                                </View>

                                                <View className="w-full flex-row items-center">
                                                    <Ionicons
                                                        name="location-outline"
                                                        size={17}
                                                        color="#16A34A"
                                                    />
                                                    <Text
                                                        numberOfLines={1}
                                                        className="ml-2 flex-1 text-xs text-gray-600"
                                                    >
                                                        {donation.pickupAddress}
                                                    </Text>
                                                </View>
                                            </View>

                                            {/* Request Summary */}
                                            <View className="mt-4 border-t border-gray-100 pt-4">
                                                <View className="flex-row items-center justify-between">
                                                    <View className="flex-row items-center">
                                                        <Ionicons
                                                            name="people-outline"
                                                            size={19}
                                                            color="#16A34A"
                                                        />
                                                        <Text className="ml-2 text-sm font-bold text-gray-800">
                                                            {donation.requests.length} Food Requests
                                                        </Text>
                                                    </View>

                                                    {pendingRequests > 0 && (
                                                        <View className="rounded-full bg-orange-50 px-3 py-1">
                                                            <Text className="text-xs font-bold text-orange-600">
                                                                {pendingRequests} Pending
                                                            </Text>
                                                        </View>
                                                    )}
                                                </View>

                                                <Pressable
                                                    onPress={() =>
                                                        setExpandedDonationId(
                                                            expanded ? null : donation.id
                                                        )
                                                    }
                                                    className="mt-4 flex-row items-center justify-center rounded-xl border border-green-100 bg-green-50 py-3"
                                                >
                                                    <Text className="font-bold text-green-700">
                                                        {expanded
                                                            ? 'Hide Requests'
                                                            : 'View Requests & Details'}
                                                    </Text>

                                                    <Ionicons
                                                        name={
                                                            expanded
                                                                ? 'chevron-up'
                                                                : 'chevron-down'
                                                        }
                                                        size={18}
                                                        color="#15803D"
                                                        style={{ marginLeft: 7 }}
                                                    />
                                                </Pressable>
                                            </View>

                                            {/* Expandable Requests */}
                                            {expanded && (
                                                <View className="mt-4 border-t border-gray-100 pt-4">
                                                    {donation.requests.length === 0 ? (
                                                        <View className="items-center py-5">
                                                            <Ionicons
                                                                name="mail-open-outline"
                                                                size={32}
                                                                color="#9CA3AF"
                                                            />
                                                            <Text className="mt-2 text-sm text-gray-500">
                                                                No recipient requests yet.
                                                            </Text>
                                                        </View>
                                                    ) : (
                                                        donation.requests.map((request) => {
                                                            const requestStyle = getStatusStyle(request.status);

                                                            return (
                                                                <View
                                                                    key={request.id}
                                                                    className="mb-3 rounded-2xl bg-[#F8FAF8] p-4"
                                                                >
                                                                    <View className="flex-row items-start justify-between">
                                                                        <View className="flex-1">
                                                                            <Text className="text-sm font-extrabold text-gray-900">
                                                                                {request.recipient.fullName}
                                                                            </Text>
                                                                            <Text className="mt-1 text-xs text-gray-500">
                                                                                {request.recipient.email}
                                                                            </Text>
                                                                        </View>

                                                                        <View
                                                                            style={{
                                                                                backgroundColor: requestStyle.backgroundColor,
                                                                            }}
                                                                            className="rounded-full px-3 py-1"
                                                                        >
                                                                            <Text
                                                                                style={{
                                                                                    color: requestStyle.color,
                                                                                }}
                                                                                className="text-[10px] font-bold"
                                                                            >
                                                                                {request.status}
                                                                            </Text>
                                                                        </View>
                                                                    </View>

                                                                    {request.recipient.phone && (
                                                                        <View className="mt-3 flex-row items-center">
                                                                            <Ionicons
                                                                                name="call-outline"
                                                                                size={15}
                                                                                color="#64748B"
                                                                            />
                                                                            <Text className="ml-2 text-xs text-gray-600">
                                                                                {request.recipient.phone}
                                                                            </Text>
                                                                        </View>
                                                                    )}

                                                                    <Text className="mt-3 text-xs leading-5 text-gray-600">
                                                                        Message: {request.message || 'No message provided'}
                                                                    </Text>

                                                                    {request.status === 'PENDING' && (
                                                                        <View className="mt-4 flex-row gap-3">
                                                                            <Pressable
                                                                                disabled={updatingRequestId !== null}
                                                                                onPress={() =>
                                                                                    handleRequestStatus(
                                                                                        donation.id,
                                                                                        request.id,
                                                                                        'ACCEPTED'
                                                                                    )
                                                                                }
                                                                                className="flex-1 flex-row items-center justify-center rounded-xl bg-green-700 py-3"
                                                                            >
                                                                                {updatingRequestId === request.id ? (
                                                                                    <ActivityIndicator color="white" />
                                                                                ) : (
                                                                                    <>
                                                                                        <Ionicons
                                                                                            name="checkmark-circle-outline"
                                                                                            size={17}
                                                                                            color="white"
                                                                                        />
                                                                                        <Text className="ml-1 font-bold text-white">
                                                                                            Accept
                                                                                        </Text>
                                                                                    </>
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
                                                                                className="flex-1 flex-row items-center justify-center rounded-xl bg-red-50 py-3"
                                                                            >
                                                                                <Ionicons
                                                                                    name="close-circle-outline"
                                                                                    size={17}
                                                                                    color="#DC2626"
                                                                                />
                                                                                <Text className="ml-1 font-bold text-red-600">
                                                                                    Reject
                                                                                </Text>
                                                                            </Pressable>
                                                                        </View>
                                                                    )}
                                                                </View>
                                                            );
                                                        })
                                                    )}
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                );
                            })
                        )}
                    </View>
                </ScrollView>
            )}
        </SafeAreaView>
    );
}