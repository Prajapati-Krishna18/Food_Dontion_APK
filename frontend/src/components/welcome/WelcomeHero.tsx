
import { View, Text } from 'react-native';
import FoodDonationIllustration from './FoodDonationIllustration';

export default function WelcomeHero() {
  return (
    <View className="mt-8 items-center px-6">

      <Text className="text-center text-3xl font-extrabold leading-[40px] text-gray-900">
        Turn Surplus Food into Someone's
        <Text className="text-green-600"> Next Meal.</Text>
      </Text>

      <FoodDonationIllustration />

      <Text className="text-center text-sm leading-6 text-gray-500">
        Connect food donors with NGOs and people in need.
        Reduce waste, feed more people, and spread kindness.
      </Text>

    </View>
  );
}