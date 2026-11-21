import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';

import WelcomeHeader from '../components/welcome/WelcomeHeader';
import WelcomeHero from '../components/welcome/WelcomeHero';
import WelcomeBenefits from '../components/welcome/WelcomeBenefits';
import WelcomePagination from '../components/welcome/WelcomePagination';
import WelcomeActions from '../components/welcome/WelcomeActions';

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-8"
      >
        <WelcomeHeader />
        <WelcomeHero />
        <WelcomeBenefits />
        <WelcomePagination />
        <WelcomeActions />
        
      </ScrollView>
    </SafeAreaView>
  );
}