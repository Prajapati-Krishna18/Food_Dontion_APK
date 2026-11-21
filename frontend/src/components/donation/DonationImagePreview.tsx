
import { View, Text, Image, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface DonationImagePreviewProps {
    imageUri: string | null;
    onRemove: () => void;
    onRetake: () => void;
}

export default function DonationImagePreview({
    imageUri,
    onRemove,
    onRetake,
}: DonationImagePreviewProps) {
    if (!imageUri) {
        return (
            <View className="items-center rounded-2xl border-2 border-dashed border-green-300 bg-green-50 p-6">
                <Ionicons name="image-outline" size={45} color="#16A34A" />

                <Text className="mt-3 font-bold text-gray-800">
                    No Food Image Captured
                </Text>

                <Text className="mt-1 text-center text-sm text-gray-500">
                    Capture a photograph of your food donation.
                </Text>
            </View>
        );
    }

    return (
        <View className="overflow-hidden rounded-2xl bg-white">

            {/* Captured Image */}
            <Image
                source={{ uri: imageUri }}
                className="h-64 w-full"
                resizeMode="cover"
            />

            {/* Image Actions */}
            <View className="flex-row gap-3 p-3">

                <Pressable
                    onPress={onRetake}
                    className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-green-50 py-3"
                >
                    <Ionicons name="camera-outline" size={19} color="#16A34A" />

                    <Text className="font-semibold text-green-700">
                        Retake
                    </Text>
                </Pressable>

                <Pressable
                    onPress={onRemove}
                    className="flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-red-50 py-3"
                >
                    <Ionicons name="trash-outline" size={19} color="#DC2626" />

                    <Text className="font-semibold text-red-600">
                        Remove
                    </Text>
                </Pressable>

            </View>
        </View>
    );
}
