
import { ScrollView, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import AuthHeader from '../components/auth/AuthHeader';
import RegisterForm from '../components/auth/RegisterForm';

export default function RegisterScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="pb-10"
      >
        {/* Registration Branding */}
        <View className="mt-6 items-center">
          <View className="h-16 w-16 items-center justify-center rounded-2xl bg-green-100">
            <Text className="text-3xl">💚</Text>
          </View>

          <Text className="mt-3 text-xl font-extrabold text-green-700">
            FoodShare
          </Text>
        </View>

        {/* Registration Header */}
        <AuthHeader
          title="Create Account"
          subtitle="Join FoodShare and help reduce food waste while feeding people in need."
        />

        {/* Registration Form */}
        <RegisterForm />

        {/* Login Navigation */}
        <View className="mt-8 flex-row justify-center">
          <Text className="text-gray-500">
            Already have an account?{' '}
          </Text>

          <Text
            className="font-bold text-green-700"
            onPress={() => router.replace('/login')}
          >
            Log In
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
