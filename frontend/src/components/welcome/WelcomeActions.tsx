import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function WelcomeActions() {
  return (
    <View className="mt-7 gap-3 px-6">

      {/* Get Started Button */}
      <Pressable
        onPress={() => router.push('/register')}
        className="flex-row items-center justify-center gap-2 rounded-full bg-green-600 py-4 active:bg-green-700"
      >
        <Text className="text-base font-bold text-white">
          Get Started
        </Text>

        <Ionicons name="arrow-forward" size={20} color="white" />
      </Pressable>

      {/* Log In Button */}
      <Pressable
        onPress={() => router.push('/login')}
        className="items-center justify-center rounded-full border border-green-600 bg-white py-4 active:bg-green-50"
      >
        <Text className="text-base font-bold text-green-700">
          Log In
        </Text>
      </Pressable>

    </View>
  );
}