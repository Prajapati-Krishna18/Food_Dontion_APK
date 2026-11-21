
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import DonationForm from '../../components/donation/DonationForm';

export default function CreateDonationScreen() {
    return (
        <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>

            {/* Header */}
            <View className="flex-row items-center px-5 py-4">

                <Pressable
                    onPress={() => router.replace('/donor/dashboard')}
                    className="mr-4 h-11 w-11 items-center justify-center rounded-full bg-white"
                >
                    <Ionicons name="arrow-back" size={22} color="#15803D" />
                </Pressable>

                <View>
                    <Text className="text-xl font-extrabold text-gray-900">
                        Create Donation
                    </Text>

                    <Text className="mt-1 text-xs text-gray-500">
                        Share your surplus food with others
                    </Text>
                </View>

            </View>

            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerClassName="pb-10"
            >

                {/* Information Card */}
                <View className="mx-5 mb-6 rounded-2xl bg-green-50 p-4">
                    <View className="flex-row items-center">
                        <Ionicons name="heart" size={22} color="#16A34A" />

                        <Text className="ml-2 font-bold text-green-800">
                            Your donation matters!
                        </Text>
                    </View>

                    <Text className="mt-2 text-sm leading-5 text-green-700">
                        Provide accurate food details so recipients can
                        safely collect and use your donation.
                    </Text>
                </View>

                {/* Donation Form */}
                <DonationForm />

            </ScrollView>

        </SafeAreaView>
    );
}
