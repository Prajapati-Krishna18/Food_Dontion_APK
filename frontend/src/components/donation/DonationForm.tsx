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
    { label: 'Cooked Meals', value: 'COOKED_MEALS' },
    { label: 'Fruits', value: 'FRUITS' },
    { label: 'Vegetables', value: 'VEGETABLES' },
    { label: 'Bakery', value: 'BAKERY' },
    { label: 'Dairy', value: 'DAIRY' },
    { label: 'Other', value: 'OTHER' },
];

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

        // Check required fields
        if (
            !title.trim() ||
            !description.trim() ||
            !quantity.trim() ||
            !pickupAddress.trim()
        ) {
            setError('Please fill all required fields.');
            return;
        }

        // Check quantity
        if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
            setError('Please enter a valid quantity.');
            return;
        }

        // Check authentication
        if (!token) {
            setError('Please login again to publish your donation.');
            return;
        }

        // Check dates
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

            // Send donation to backend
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


    return (
        <View className="gap-5 px-5">

            {/* Food Title */}
            <View>
                <Text className="mb-2 font-semibold text-gray-800">
                    Food Title *
                </Text>

                <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="e.g. Fresh Vegetable Rice"
                    className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-gray-900"
                />
            </View>

            {/* Description */}
            <View>
                <Text className="mb-2 font-semibold text-gray-800">
                    Food Description *
                </Text>

                <TextInput
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Describe the food and its condition..."
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    className="min-h-28 rounded-xl border border-gray-200 bg-gray-50 p-4 text-gray-900"
                />
            </View>

            {/* Food Image */}
            <DonationImagePicker
                onImageSelected={setFoodImages}
            />

            {/* Food Category */}
            <View>
                <Text className="mb-3 font-semibold text-gray-800">
                    Food Category *
                </Text>

                <View className="flex-row flex-wrap gap-2">
                    {foodCategories.map((item) => {
                        const selected = category === item.value;

                        return (
                            <Pressable
                                key={item.value}
                                onPress={() => setCategory(item.value)}
                                className={`rounded-full border px-4 py-3 ${selected
                                    ? 'border-green-600 bg-green-50'
                                    : 'border-gray-200 bg-white'
                                    }`}
                            >
                                <Text
                                    className={`text-sm font-semibold ${selected ? 'text-green-700' : 'text-gray-600'
                                        }`}
                                >
                                    {item.label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            </View>

            {/* Preparation and Expiry Date */}
            <DonationDatePicker
                preparedAt={preparedAt}
                expiryAt={expiryAt}
                onPreparedAtChange={setPreparedAt}
                onExpiryAtChange={setExpiryAt}
            />

            {/* Quantity */}
            <View>
                <Text className="mb-2 font-semibold text-gray-800">
                    Food Quantity *
                </Text>

                <View className="flex-row gap-3">
                    <TextInput
                        value={quantity}
                        onChangeText={(value) =>
                            setQuantity(value.replace(/[^0-9.]/g, ''))
                        }
                        placeholder="Enter quantity"
                        keyboardType="decimal-pad"
                        className="flex-1 rounded-xl border border-gray-200 bg-gray-50 p-4 text-gray-900"
                    />

                    <Pressable
                        onPress={() =>
                            setUnit(unit === 'Packets' ? 'Kg' : 'Packets')
                        }
                        className="min-w-28 flex-row items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3"
                    >
                        <Text className="font-semibold text-gray-700">
                            {unit}
                        </Text>

                        <Ionicons name="chevron-down" size={16} color="#6B7280" />
                    </Pressable>
                </View>
            </View>

            {/* Pickup Address */}
            <View>
                <Text className="mb-2 font-semibold text-gray-800">
                    Pickup Address *
                </Text>

                <TextInput
                    value={pickupAddress}
                    onChangeText={setPickupAddress}
                    placeholder="Enter complete pickup address"
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                    className="min-h-24 rounded-xl border border-gray-200 bg-gray-50 p-4 text-gray-900"
                />
            </View>

            {error ? (
                <Text className="text-center text-sm font-medium text-red-600">
                    {error}
                </Text>
            ) : null}

            {/* Submit Button */}
            <Pressable
                onPress={handleDonation}
                disabled={loading}
                className={`mt-3 flex-row items-center justify-center gap-2 rounded-full py-4 ${loading ? 'bg-green-400' : 'bg-green-600 active:bg-green-700'
                    }`}
            >
                {loading ? (
                    <>
                        <ActivityIndicator color="#FFFFFF" />

                        <Text className="font-bold text-white">
                            Publishing...
                        </Text>
                    </>
                ) : (
                    <>
                        <Ionicons
                            name="add-circle-outline"
                            size={21}
                            color="white"
                        />

                        <Text className="font-bold text-white">
                            Publish Donation
                        </Text>
                    </>
                )}
            </Pressable>

        </View>
    );
}
