import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

interface AuthHeaderProps {
    title: string;
    subtitle: string;
}

export default function AuthHeader({
    title,
    subtitle,
}: AuthHeaderProps) {
    return (
        <View className="px-6 pt-4">

            {/* Back Button */}
            <Pressable
                onPress={() => router.replace('/')}
                className="mb-8 h-11 w-11 items-center justify-center rounded-full bg-green-50"
            >
                <Ionicons
                    name="arrow-back"
                    size={22}
                    color="#15803D"
                />
            </Pressable>

            {/* Heading */}
            <Text className="text-3xl font-extrabold text-gray-900">
                {title}
            </Text>

            {/* Subtitle */}
            <Text className="mt-2 text-base leading-6 text-gray-500">
                {subtitle}
            </Text>

        </View>
    );
}
