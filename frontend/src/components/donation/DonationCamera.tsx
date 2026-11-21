import { useRef, useState } from 'react';
import {
    View,
    Text,
    Pressable,
    ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

interface DonationCameraProps {
    onCapture: (imageUri: string) => void;
}

export default function DonationCamera({
    onCapture,
}: DonationCameraProps) {
    const cameraRef = useRef<CameraView>(null);

    const [permission, requestPermission] = useCameraPermissions();
    const [facing, setFacing] = useState<'back' | 'front'>('back');
    const [isCapturing, setIsCapturing] = useState(false);

    const handleCapture = async () => {
        if (!cameraRef.current || isCapturing) return;

        try {
            setIsCapturing(true);

            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.7,
                shutterSound : false
            });

            if (photo?.uri) {
                onCapture(photo.uri);
            }
        } catch (error) {
            console.error('Camera capture failed:', error);
        } finally {
            setIsCapturing(false);
        }
    };

    // Permission is still being checked
    if (!permission) {
        return (
            <View className="items-center p-5">
                <ActivityIndicator color="#16A34A" />
            </View>
        );
    }

    // Camera permission is not granted
    if (!permission.granted) {
        return (
            <View className="items-center rounded-2xl bg-green-50 p-6">
                <Ionicons
                    name="camera-outline"
                    size={40}
                    color="#16A34A"
                />

                <Text className="mt-3 text-lg font-bold text-gray-900">
                    Camera Permission Required
                </Text>

                <Text className="mt-2 text-center text-sm text-gray-500">
                    Allow camera access to capture food donation photographs.
                </Text>

                <Pressable
                    onPress={requestPermission}
                    className="mt-5 rounded-full bg-green-600 px-6 py-3"
                >
                    <Text className="font-bold text-white">
                        Allow Camera Access
                    </Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View className="overflow-hidden rounded-2xl bg-black">

            {/* Live Camera Preview */}
            <CameraView
                ref={cameraRef}
                style={{ height: 350, width: '100%' }}
                facing={facing}
                mirror={true}
            />

            {/* Camera Controls */}
            <View className="flex-row items-center justify-around bg-gray-900 py-5">

                {/* Switch Camera */}
                <Pressable
                    onPress={() =>
                        setFacing((current) =>
                            current === 'back' ? 'front' : 'back'
                        )
                    }
                    className="h-12 w-12 items-center justify-center rounded-full bg-gray-700"
                >
                    <Ionicons
                        name="camera-reverse-outline"
                        size={25}
                        color="white"
                    />
                </Pressable>

                {/* Capture Photo */}
                <Pressable
                    onPress={handleCapture}
                    disabled={isCapturing}
                    className="h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-green-600"
                >
                    {isCapturing ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Ionicons name="camera" size={28} color="white" />
                    )}
                </Pressable>

                {/* Camera Label */}
                <View className="h-12 w-12 items-center justify-center">
                    <Ionicons name="image-outline" size={25} color="white" />
                </View>

            </View>
        </View>
    );
}
