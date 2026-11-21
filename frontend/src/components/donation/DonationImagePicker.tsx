
import { useState } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import DonationCamera from './DonationCamera';
import DonationImagePreview from './DonationImagePreview';

type DonationImagePickerProps = {
    onImageSelected: (imageUris: string[]) => void;
};

const MAX_IMAGES = 5;

export default function DonationImagePicker({
    onImageSelected,
}: DonationImagePickerProps) {
    const [imageUris, setImageUris] = useState<string[]>([]);
    const [showCamera, setShowCamera] = useState(false);

    const [mediaPermission, requestMediaPermission] =
        ImagePicker.useMediaLibraryPermissions();

    // Update selected images
    const updateImages = (images: string[]) => {
        setImageUris(images);
        onImageSelected(images);
    };

    // Add a captured camera image
    const handleCapture = (uri: string) => {
        if (imageUris.length >= MAX_IMAGES) {
            Alert.alert('Image limit reached', 'You can select up to 5 images.');
            return;
        }

        updateImages([...imageUris, uri]);
        setShowCamera(false);
    };

    // Select multiple images from gallery
    const handlePickImage = async () => {
        try {
            if (!mediaPermission?.granted) {
                const permission = await requestMediaPermission();

                if (!permission.granted) {
                    Alert.alert('Permission required', 'Gallery permission is required.');
                    return;
                }
            }

            const remainingImages = MAX_IMAGES - imageUris.length;

            if (remainingImages <= 0) {
                Alert.alert('Image limit reached', 'You can select up to 5 images.');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsMultipleSelection: true,
                selectionLimit: remainingImages,
                allowsEditing: false,
                quality: 0.7,
            });

            if (!result.canceled && result.assets.length > 0) {
                const newImages = result.assets.map((asset) => asset.uri);

                updateImages([...imageUris, ...newImages].slice(0, MAX_IMAGES));
                setShowCamera(false);
            }
        } catch (error) {
            console.log('Gallery selection error:', error);
            Alert.alert('Error', 'Unable to select images.');
        }
    };

    // Remove one image
    const handleRemove = (index: number) => {
        const updatedImages = imageUris.filter((_, i) => i !== index);
        updateImages(updatedImages);
    };

    if (showCamera) {
        return (
            <View className="gap-3">
                <DonationCamera onCapture={handleCapture} />

                <Pressable
                    onPress={() => setShowCamera(false)}
                    className="rounded-xl bg-gray-200 p-3"
                >
                    <Text className="text-center font-semibold text-gray-700">
                        Cancel Camera
                    </Text>
                </Pressable>

                <Pressable
                    onPress={handlePickImage}
                    className="rounded-xl border border-green-600 p-3"
                >
                    <Text className="text-center font-semibold text-green-700">
                        Choose from Gallery
                    </Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View className="gap-3">
            <Text className="font-semibold text-gray-800">
                Food Images ({imageUris.length}/{MAX_IMAGES})
            </Text>

            {imageUris.map((uri, index) => (
                <View key={`${uri}-${index}`}>
                    <DonationImagePreview
                        imageUri={uri}
                        onRemove={() => handleRemove(index)}
                        onRetake={() => setShowCamera(true)}
                    />
                </View>
            ))}

            {imageUris.length < MAX_IMAGES && (
                <>
                    <Pressable
                        onPress={() => setShowCamera(true)}
                        className="rounded-xl bg-green-600 p-4"
                    >
                        <Text className="text-center font-semibold text-white">
                            Take Photo
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={handlePickImage}
                        className="rounded-xl border border-green-600 p-4"
                    >
                        <Text className="text-center font-semibold text-green-700">
                            Upload Photo from Gallery
                        </Text>
                    </Pressable>
                </>
            )}

            {imageUris.length === MAX_IMAGES && (
                <Text className="text-center text-sm text-gray-500">
                    Maximum 5 images selected.
                </Text>
            )}
        </View>
    );
}
