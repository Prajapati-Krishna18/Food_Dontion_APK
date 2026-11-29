
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import DonationForm from '../../components/donation/DonationForm';

export default function CreateDonationScreen() {
    return (
        <SafeAreaView className="flex-1 bg-[#F8FAF8]" edges={['top']}>
            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 35 }}
            >
                {/* Header */}
                <View className="flex-row items-center px-5 pb-5 pt-4">
                    <Pressable
                        onPress={() => router.replace('/donor/dashboard')}
                        className="mr-4 h-12 w-12 items-center justify-center rounded-full bg-[#E4F8EA]"
                    >
                        <Ionicons
                            name="arrow-back"
                            size={25}
                            color="#168447"
                        />
                    </Pressable>

                    <View className="flex-1">
                        <Text className="text-2xl font-extrabold text-[#17251C]">
                            Create Donation
                        </Text>

                        <Text className="mt-1 text-sm text-gray-500">
                            Share your surplus food with others
                        </Text>
                    </View>

                    <Ionicons
                        name="gift-outline"
                        size={31}
                        color="#168447"
                    />
                </View>

                {/* Information Banner */}
                <View className="mx-5 mb-7 flex-row items-center rounded-3xl bg-[#E8F9ED] p-5">
                    <View className="mr-4 h-14 w-14 items-center justify-center rounded-2xl bg-[#D2F3DD]">
                        <Ionicons
                            name="heart"
                            size={30}
                            color="#169B50"
                        />
                    </View>

                    <View className="flex-1">
                        <Text className="text-base font-extrabold text-[#176B3B]">
                            Your donation matters!
                        </Text>

                        <Text className="mt-2 text-sm leading-5 text-[#347B50]">
                            Provide accurate food details so recipients can
                            safely collect and use your donation.
                        </Text>
                    </View>
                </View>

                {/* Donation Form */}
                <DonationForm />
            </ScrollView>
        </SafeAreaView>
    );
}
