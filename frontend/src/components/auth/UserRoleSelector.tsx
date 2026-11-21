
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type UserRole = 'DONOR' | 'RECIPIENT';

interface UserRoleSelectorProps {
    selectedRole: UserRole;
    onSelectRole: (role: UserRole) => void;
}

const roles = [
    {
        id: 'DONOR' as const,
        title: 'Food Donor',
        description: 'I want to donate surplus food.',
        icon: 'fast-food-outline' as const,
    },
    {
        id: 'RECIPIENT' as const,
        title: 'Food Recipient',
        description: 'I want to receive available food.',
        icon: 'people-outline' as const,
    },
];

export default function UserRoleSelector({
    selectedRole,
    onSelectRole,
}: UserRoleSelectorProps) {
    return (
        <View className="gap-3">
            <Text className="text-base font-bold text-gray-800">
                Select Your Role
            </Text>

            {roles.map((role) => {
                const isSelected = selectedRole === role.id;

                return (
                    <Pressable
                        key={role.id}
                        onPress={() => onSelectRole(role.id)}
                        className={`flex-row items-center rounded-2xl border p-4 ${isSelected
                                ? 'border-green-600 bg-green-50'
                                : 'border-gray-200 bg-white'
                            }`}
                    >
                        <View className="mr-3 h-12 w-12 items-center justify-center rounded-xl bg-green-100">
                            <Ionicons
                                name={role.icon}
                                size={25}
                                color="#16A34A"
                            />
                        </View>

                        <View className="flex-1">
                            <Text className="font-bold text-gray-900">
                                {role.title}
                            </Text>

                            <Text className="mt-1 text-xs text-gray-500">
                                {role.description}
                            </Text>
                        </View>

                        <Ionicons
                            name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                            size={22}
                            color={isSelected ? '#16A34A' : '#9CA3AF'}
                        />
                    </Pressable>
                );
            })}
        </View>
    );
}
