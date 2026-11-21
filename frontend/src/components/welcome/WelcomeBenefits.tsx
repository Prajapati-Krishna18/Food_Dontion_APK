
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const benefits = [
  {
    id: 1,
    title: 'Reduce Food Waste',
    icon: 'leaf-outline' as const,
  },
  {
    id: 2,
    title: 'Feed People in Need',
    icon: 'heart-outline' as const,
  },
  {
    id: 3,
    title: 'Build a Caring Community',
    icon: 'people-outline' as const,
  },
];

export default function WelcomeBenefits() {
  return (
    <View className="mt-8 px-5">

      <View className="flex-row justify-between">

        {benefits.map((benefit) => (
          <View
            key={benefit.id}
            className="w-[31%] items-center"
          >
            <View className="mb-3 h-14 w-14 items-center justify-center rounded-2xl bg-green-50">
              <Ionicons
                name={benefit.icon}
                size={27}
                color="#16A34A"
              />
            </View>

            <Text className="text-center text-xs font-semibold leading-5 text-gray-700">
              {benefit.title}
            </Text>
          </View>
        ))}

      </View>
    </View>
  );
}
