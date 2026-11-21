import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function WelcomeHeader() {
  return (
    <View className="flex-row items-center justify-between px-6 pt-3">

      {/* FoodShare Logo and Name */}
      <View className="flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-green-100">
          <Ionicons name="heart" size={27} color="#16A34A" />
        </View>

        <View>
          <Text className="text-xl font-extrabold text-gray-900">
            FoodShare
          </Text>

          <Text className="text-[9px] font-semibold tracking-[2px] text-green-700">
            FOOD DONATION PLATFORM
          </Text>
        </View>
      </View>

      {/* Skip Button */}
      <Pressable
        onPress={() => router.replace("/login")}
        className="rounded-full bg-green-50 px-5 py-2"
      >
        <Text className="font-semibold text-green-700">
          Skip
        </Text>
      </Pressable>

    </View>
  );
}