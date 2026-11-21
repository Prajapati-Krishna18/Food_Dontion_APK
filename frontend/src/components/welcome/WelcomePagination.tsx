import { View } from 'react-native';

interface WelcomePaginationProps {
  activeIndex?: number;
}

export default function WelcomePagination({
  activeIndex = 0,
}: WelcomePaginationProps) {
  return (
    <View className="mt-6 flex-row items-center justify-center gap-2">
      {[0, 1, 2].map((index) => (
        <View
          key={index}
          className={`h-2 rounded-full ${
            activeIndex === index
              ? 'w-7 bg-green-600'
              : 'w-2 bg-green-200'
          }`}
        />
      ))}
    </View>
  );
}