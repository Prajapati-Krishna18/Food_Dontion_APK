
import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useAuth } from '../../contexts/AuthContent';
import { createDonation } from '../../services/donation.service';

import DonationImagePicker from './DonationImagePicker';
import DonationDatePicker from './DonationDatePicker';

const foodCategories = [
    { label: 'Cooked Meals', value: 'COOKED_MEALS', icon: 'restaurant-outline' as const },
    { label: 'Fruits', value: 'FRUITS', icon: 'nutrition-outline' as const },
    { label: 'Vegetables', value: 'VEGETABLES', icon: 'leaf-outline' as const },
    { label: 'Bakery', value: 'BAKERY', icon: 'cafe-outline' as const },
    { label: 'Dairy', value: 'DAIRY', icon: 'water-outline' as const },
    { label: 'Other', value: 'OTHER', icon: 'grid-outline' as const },
];

const units = ['Packets', 'Kg', 'Grams', 'Litres', 'Pieces'];

export default function DonationForm() {
    const { token } = useAuth();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('COOKED_MEALS');
    const [quantity, setQuantity] = useState('');
    const [unit, setUnit] = useState('Packets');
    const [pickupAddress, setPickupAddress] = useState('');
    const [foodImages, setFoodImages] = useState<string[]>([]);

    const [preparedAt, setPreparedAt] = useState(new Date());

    const [expiryAt, setExpiryAt] = useState(() => {
        const date = new Date();
        date.setHours(date.getHours() + 24);
        return date;
    });

    const handleDonation = async () => {
        setError('');

        if (
            !title.trim() ||
            !description.trim() ||
            !quantity.trim() ||
            !pickupAddress.trim()
        ) {
            setError('Please fill all required fields.');
            return;
        }

        if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
            setError('Please enter a valid quantity.');
            return;
        }

        if (!token) {
            setError('Please login again to publish your donation.');
            return;
        }

        if (expiryAt <= preparedAt) {
            setError('Expiry must be after preparation time.');
            return;
        }

        if (expiryAt <= new Date()) {
            setError('Food has already expired.');
            return;
        }

        try {
            setLoading(true);

            const donationData = {
                title: title.trim(),
                description: description.trim(),
                category,
                quantity: Number(quantity),
                unit,
                pickupAddress: pickupAddress.trim(),
                foodImages,
                preparedAt: preparedAt.toISOString(),
                expiryAt: expiryAt.toISOString(),
            };

            const response = await createDonation(donationData, token);

            Alert.alert(
                'Success!',
                response.message || 'Your donation has been published successfully.',
                [
                    {
                        text: 'OK',
                        onPress: () => router.replace('/donor/dashboard'),
                    },
                ]
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to publish donation. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const FieldLabel = ({ children }: { children: string }) => (
        <Text className="mb-3 text-base font-bold text-[#202B24]">
            {children}
        </Text>
    );

    const inputStyle =
        'rounded-2xl border border-[#E1E7E2] bg-white px-4 py-4 text-base text-gray-900';

    return (
        <View className="gap-7 px-5">

            {/* Food Title */}
            <View>
                <FieldLabel>Food Title *</FieldLabel>

                <View className="flex-row items-center rounded-2xl border border-[#E1E7E2] bg-white px-4">
                    <Ionicons name="restaurant-outline" size={21} color="#64748B" />

                    <TextInput
                        value={title}
                        onChangeText={setTitle}
                        placeholder="e.g. Fresh Vegetable Rice"
                        placeholderTextColor="#9CA3AF"
                        className="flex-1 py-4 pl-3 text-base text-gray-900"
                    />
                </View>
            </View>

            {/* Description */}
            <View>
                <FieldLabel>Food Description *</FieldLabel>

                <View className="flex-row items-start rounded-2xl border border-[#E1E7E2] bg-white px-4">
                    <Ionicons
                        name="document-text-outline"
                        size={21}
                        color="#64748B"
                        style={{ marginTop: 17 }}
                    />

                    <TextInput
                        value={description}
                        onChangeText={setDescription}
                        placeholder="Describe the food and its condition..."
                        placeholderTextColor="#9CA3AF"
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                        className="min-h-32 flex-1 py-4 pl-3 text-base text-gray-900"
                    />
                </View>
            </View>

            {/* Images */}
            <View>
                <View className="mb-3 flex-row items-center justify-between">
                    <FieldLabel>Food Images</FieldLabel>
                    <Text className="text-xs font-semibold text-gray-400">
                        Up to 5 photos
                    </Text>
                </View>

                <View className="rounded-2xl border border-[#E1E7E2] bg-white p-3">
                    <DonationImagePicker onImageSelected={setFoodImages} />
                </View>
            </View>

            {/* Category */}
            <View>
                <FieldLabel>Food Category *</FieldLabel>

                <View className="flex-row flex-wrap gap-3">
                    {foodCategories.map((item) => {
                        const selected = category === item.value;

                        return (
                            <Pressable
                                key={item.value}
                                onPress={() => setCategory(item.value)}
                                className={`flex-row items-center rounded-full border px-4 py-3 ${selected
                                        ? 'border-[#169B50] bg-[#E8F9ED]'
                                        : 'border-[#E1E7E2] bg-white'
                                    }`}
                            >
                                <Ionicons
                                    name={item.icon}
                                    size={18}
                                    color={selected ? '#168447' : '#64748B'}
                                />

                                <Text
                                    className={`ml-2 text-sm font-semibold ${selected
                                            ? 'text-[#168447]'
                                            : 'text-gray-600'
                                        }`}
                                >
                                    {item.label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            {/* Preparation Date */}
            <View>
                <FieldLabel>Food Preparation Date & Time *</FieldLabel>

                <View className="rounded-2xl border border-[#E1E7E2] bg-white p-3">
                    <DonationDatePicker
                        preparedAt={preparedAt}
                        expiryAt={expiryAt}
                        onPreparedAtChange={setPreparedAt}
                        onExpiryAtChange={setExpiryAt}
                    />
                </View>
            </View>

            {/* Quantity */}
            <View>
                <FieldLabel>Food Quantity *</FieldLabel>

                <View className="flex-row gap-3">
                    <View className="flex-1 flex-row items-center rounded-2xl border border-[#E1E7E2] bg-white px-4">
                        <Ionicons
                            name="cube-outline"
                            size={21}
                            color="#64748B"
                        />

                        <TextInput
                            value={quantity}
                            onChangeText={(value) =>
                                setQuantity(value.replace(/[^0-9.]/g, ''))
                            }
                            placeholder="Enter quantity"
                            placeholderTextColor="#9CA3AF"
                            keyboardType="decimal-pad"
                            className="flex-1 py-4 pl-3 text-base text-gray-900"
                        />
                    </View>

                    <Pressable
                        onPress={() => {
                            const currentIndex = units.indexOf(unit);
                            setUnit(units[(currentIndex + 1) % units.length]);
                        }}
                        className="min-w-28 flex-row items-center justify-center rounded-2xl border border-[#E1E7E2] bg-white px-3"
                    >
                        <Text className="font-bold text-gray-700">
                            {unit}
                        </Text>

                        <Ionicons
                            name="chevron-down"
                            size={17}
                            color="#64748B"
                            style={{ marginLeft: 8 }}
                        />
                    </Pressable>
                </View>
            </View>

            {/* Pickup Address */}
            <View>
                <FieldLabel>Pickup Address *</FieldLabel>

                <View className="flex-row items-start rounded-2xl border border-[#E1E7E2] bg-white px-4">
                    <Ionicons
                        name="location-outline"
                        size={21}
                        color="#64748B"
                        style={{ marginTop: 17 }}
                    />

                    <TextInput
                        value={pickupAddress}
                        onChangeText={setPickupAddress}
                        placeholder="Enter complete pickup address"
                        placeholderTextColor="#9CA3AF"
                        multiline
                        numberOfLines={3}
                        textAlignVertical="top"
                        className="min-h-28 flex-1 py-4 pl-3 text-base text-gray-900"
                    />
                </View>
            </View>

            {/* Error */}
            {error ? (
                <View className="flex-row items-center rounded-2xl border border-red-100 bg-red-50 p-4">
                    <Ionicons
                        name="alert-circle-outline"
                        size={21}
                        color="#DC2626"
                    />

                    <Text className="ml-2 flex-1 text-sm font-medium text-red-600">
                        {error}
                    </Text>
                </View>
            ) : null}

            {/* Publish Button */}
            <Pressable
                onPress={handleDonation}
                disabled={loading}
                className={`mt-1 flex-row items-center justify-center rounded-full py-5 ${loading ? 'bg-green-400' : 'bg-[#169B50]'
                    }`}
                style={{
                    shadowColor: '#169B50',
                    shadowOffset: { width: 0, height: 5 },
                    shadowOpacity: 0.18,
                    shadowRadius: 8,
                    elevation: 4,
                }}
            >
                {loading ? (
                    <>
                        <ActivityIndicator color="#FFFFFF" />

                        <Text className="ml-2 text-base font-extrabold text-white">
                            Publishing...
                        </Text>
                    </>
                ) : (
                    <>
                        <Ionicons
                            name="add-circle-outline"
                            size={24}
                            color="white"
                        />

                        <Text className="ml-2 text-base font-extrabold text-white">
                            Publish Donation
                        </Text>
                    </>
                )}
            </Pressable>

            <Text className="text-center text-xs leading-5 text-gray-400">
                Thank you for sharing food and making a difference in someone's life.
            </Text>
        </View>
    );
}
