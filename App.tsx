import React, { useState } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { Ionicons } from '@expo/vector-icons'
import { Image } from 'react-native'
import { UserProvider } from './contexts/UserContext'
import { DataProvider } from './contexts/DataContext'

// Auth Screens
import PhoneInputScreen from './screens/auth/PhoneInputScreen'
import OTPScreen from './screens/auth/OTPScreen'
import NameInputScreen from './screens/auth/NameInputScreen'

// Onboarding
import OnboardingScreen from './screens/onboarding/OnboardingScreen'

// Main Screens
import HomeScreen from './screens/main/HomeScreen'
import ChatbotScreen from './screens/main/ChatbotScreen'
import BudgetScreen from './screens/main/BudgetScreen'
import InvestScreen from './screens/main/InvestScreen'
import BadgesScreen from './screens/main/BadgesScreen'
import SimulatorScreen from './screens/main/SimulatorScreen'
import ChallengesScreen from './screens/main/ChallengesScreen'
import CategorizationScreen from './screens/main/CategorizationScreen'
import NotificationsScreen from './screens/main/NotificationsScreen'

const Stack = createNativeStackNavigator()
const Tab = createBottomTabNavigator()
const MainStack = createNativeStackNavigator()

function MainStackNavigator() {
  return (
    <MainStack.Navigator screenOptions={{ headerShown: false }}>
      <MainStack.Screen name="HomeTabs" component={MainTabs} />
      <MainStack.Screen name="Simulateur" component={SimulatorScreen} />
      <MainStack.Screen name="Defis" component={ChallengesScreen} />
      <MainStack.Screen name="Categorisation" component={CategorizationScreen} />
      <MainStack.Screen name="Investir" component={InvestScreen} />
      <MainStack.Screen name="Badges" component={BadgesScreen} />
      <MainStack.Screen name="Budget" component={BudgetScreen} />
      <MainStack.Screen name="Notifications" component={NotificationsScreen} />
    </MainStack.Navigator>
  )
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#FF6B35',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          height: 70,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarIcon: ({ focused, color, size }) => {
          if (route.name === 'Chatbot') {
            return (
              <Image
                source={require('./assets/slide3.png')}
                style={{
                  width: size + 4,
                  height: size + 4,
                  tintColor: focused ? '#FF6B35' : '#8E8E93',
                }}
                resizeMode="contain"
              />
            )
          }

          let iconName: keyof typeof Ionicons.glyphMap

          switch (route.name) {
            case 'Accueil':
              iconName = focused ? 'home' : 'home-outline'
              break
            case 'Budget':
              iconName = focused ? 'pie-chart' : 'pie-chart-outline'
              break
            case 'Investir':
              iconName = focused ? 'trending-up' : 'trending-up-outline'
              break
            case 'Badges':
              iconName = focused ? 'trophy' : 'trophy-outline'
              break
            default:
              iconName = 'home-outline'
          }

          return <Ionicons name={iconName} size={size} color={color} />
        },
      })}
    >
      <Tab.Screen name="Accueil" component={HomeScreen} />
      <Tab.Screen name="Chatbot" component={ChatbotScreen} />
      <Tab.Screen name="Budget" component={BudgetScreen} />
      <Tab.Screen name="Investir" component={InvestScreen} />
      <Tab.Screen name="Badges" component={BadgesScreen} />
    </Tab.Navigator>
  )
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false)

  return (
    <SafeAreaProvider>
      <UserProvider>
        <DataProvider>
          <NavigationContainer>
          <StatusBar style="auto" />

        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!isAuthenticated ? (
            <>
              <Stack.Screen name="PhoneInput">
                {(props) => (
                  <PhoneInputScreen {...props} onComplete={() => {}} />
                )}
              </Stack.Screen>

              <Stack.Screen name="OTP">
                {(props) => (
                  <OTPScreen {...props} onComplete={() => {}} />
                )}
              </Stack.Screen>

              <Stack.Screen name="NameInput">
                {(props) => (
                  <NameInputScreen
                    {...props}
                    onComplete={() => setIsAuthenticated(true)}
                  />
                )}
              </Stack.Screen>
            </>
          ) : !hasCompletedOnboarding ? (
            <Stack.Screen name="Onboarding">
              {(props) => (
                <OnboardingScreen
                  {...props}
                  onComplete={() => setHasCompletedOnboarding(true)}
                />
              )}
            </Stack.Screen>
          ) : (
            <Stack.Screen name="MainApp" component={MainStackNavigator} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
        </DataProvider>
      </UserProvider>
    </SafeAreaProvider>
  )
}
