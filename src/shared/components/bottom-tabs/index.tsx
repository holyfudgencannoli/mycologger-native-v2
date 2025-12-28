import { View, Pressable, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { iconTypes } from "./types";


    
export function MyTabBar({ navigation, state, tabs }) {


  return (
    <View style={{
      flexDirection: "row",
      height: 125,
      backgroundColor: "#50f",
    //   alignItems: "center",
    }}>
      {tabs.map((tab: {name: string, icon: iconTypes}, index: number) => {
        const isFocused = state.routes[state.index].name === tab.name;

        return (
          <Pressable
            key={index}
            id={tab.name}
            onPress={() => navigation.navigate(tab.name)}
            style={{ flex: 1, alignItems: "center", padding: 10 }}
          >
            <Ionicons
              name={tab.icon}
              size={22}
              color={isFocused ? "white" : "gray"}
            />
            <Text style={{ color: isFocused ? "white" : "gray" }}>
              {tab.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
