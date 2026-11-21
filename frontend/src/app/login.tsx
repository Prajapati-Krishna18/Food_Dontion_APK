
import { ScrollView, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AuthHeader from '../components/auth/AuthHeader';
import LoginForm from '../components/auth/LoginForm';

export default function LoginScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="pb-10"
      >
        {/* Login Branding */}
        <View className="mt-6 items-center">
          <View className="h-16 w-16 items-center justify-center rounded-2xl bg-green-100">
            <Text className="text-3xl">💚</Text>
          </View>

          <Text className="mt-3 text-xl font-extrabold text-green-700">
            FoodShare
          </Text>
        </View>

        {/* Login Header */}
        <AuthHeader
          title="Welcome Back!"
          subtitle="Login to continue sharing food and spreading kindness."
        />

        {/* Login Form */}
        <LoginForm />

        {/* Register Navigation */}
        <View className="mt-8 flex-row justify-center">
          <Text className="text-gray-500">
            Don't have an account?{' '}
          </Text>

          <Text
            className="font-bold text-green-700"
            onPress={() => require('expo-router').router.push('/register')}
          >
            Sign Up
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
