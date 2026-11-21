import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';

import WelcomeHeader from '../components/welcome/WelcomeHeader';
import WelcomeHero from '../components/welcome/WelcomeHero';
import WelcomeBenefits from '../components/welcome/WelcomeBenefits';
import WelcomePagination from '../components/welcome/WelcomePagination';
import WelcomeActions from '../components/welcome/WelcomeActions';

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-8"
      >
        <WelcomeHeader />
        <WelcomeHero />
        <WelcomeBenefits />
        <WelcomePagination />
        <WelcomeActions />
        {/* Temporary Developer Preview */}
        <View className="mt-8 gap-3 px-6">

          <Text className="text-center font-bold text-gray-500">
            DEVELOPER PREVIEW
          </Text>

          <Pressable
            onPress={() => router.push('/donor/dashboard')}
            className="rounded-xl bg-green-600 py-4"
          >
            <Text className="text-center font-bold text-white">
              Preview Donor Dashboard
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/recipient/dashboard')}
            className="rounded-xl border border-green-600 py-4"
          >
            <Text className="text-center font-bold text-green-700">
              Preview Recipient Dashboard
            </Text>
          </Pressable>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}