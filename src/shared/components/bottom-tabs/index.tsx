import * as React from 'react'
import { View, Pressable, Text } from 'react-native'
import {
  useNavigationBuilder,
  TabRouter,
  createNavigatorFactory,
} from '@react-navigation/native'

import Icon from 'react-native-vector-icons/Ionicons'

function UnmountingBottomTabs({
  initialRouteName,
  children,
  screenOptions,
}) {
  const { state, descriptors, navigation } = useNavigationBuilder(
    TabRouter,
    {
      children,
      screenOptions,
      initialRouteName,
    }
  )

  const focusedRoute = state.routes[state.index]

  return (
    <View style={{ flex: 1 }}>
      {/* 🔥 Render ONLY the focused screen */}
      <View style={{ flex: 1 }}>
        {descriptors[focusedRoute.key].render()}
      </View>

      {/* Bottom tab bar */}
      <View
        style={{
          flexDirection: 'row',
          borderTopWidth: 1,
        }}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index

          const icon =
            route.name === 'Home'
              ? 'home'
              : 'settings'

          return (
            <Pressable
              key={route.key}
              style={{ flex: 1, padding: 14 }}
              onPress={() => navigation.navigate(route.name)}
            >
              <Icon
                name={icon}
                size={22}
                color={isFocused ? 'blue' : 'gray'}
              />
              <Text>{route.name}</Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export const createUnmountingBottomTabs =
  createNavigatorFactory(UnmountingBottomTabs)
