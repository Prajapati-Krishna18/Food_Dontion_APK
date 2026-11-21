
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function FoodDonationIllustration() {
  return (
    <View className="my-7 h-56 w-64 items-center justify-center rounded-[40px] bg-green-50">

      {/* Main illustration background */}
      <View className="h-36 w-36 items-center justify-center rounded-full bg-green-100">
        <Ionicons
          name="fast-food-outline"
          size={85}
          color="#16A34A"
        />
      </View>

      {/* Heart decoration */}
      <View className="absolute right-8 top-8 h-12 w-12 items-center justify-center rounded-full bg-white">
        <Ionicons name="heart" size={25} color="#16A34A" />
      </View>

      {/* Leaf decoration */}
      <View className="absolute bottom-5 left-8 h-10 w-10 items-center justify-center rounded-full bg-white">
        <Ionicons name="leaf" size={22} color="#16A34A" />
      </View>

    </View>
  );
}
